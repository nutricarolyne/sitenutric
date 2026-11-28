-- Testes das regras de acesso (RLS), do convite, do bloqueio, dos arquivos, da agenda,
-- dos registros da paciente no app e do pré-cadastro sem login.
-- Roda no SQL Editor do Supabase. Tudo acontece dentro de uma transação que é desfeita no fim:
-- nenhuma conta, ficha ou arquivo de teste fica no banco. O resultado aparece como mensagem de erro
-- "RESULTADO ..." (é assim que o desfazer acontece). Se aparecer "FALHOU", alguma regra está errada.

create or replace function pg_temp.como(p_conta uuid) returns void language plpgsql as $$
begin
  execute 'reset role';
  if p_conta is null then
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    execute 'set local role anon';
  else
    perform set_config('request.jwt.claims', json_build_object('sub', p_conta, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
  end if;
end $$;

do $$
declare
  n uuid := gen_random_uuid();   -- nutricionista
  a uuid := gen_random_uuid();   -- paciente A (cadastrada no consultório, ativa o acesso por convite)
  b uuid := gen_random_uuid();   -- paciente B
  c uuid := gen_random_uuid();   -- paciente C (convite)
  s uuid := gen_random_uuid();   -- paciente que se cadastra sozinha pelo site
  adm uuid := gen_random_uuid(); -- admin técnico
  pa uuid; pb uuid; pc uuid;
  codigo text; codigo_a text; codigo_b text;
  qtd int; texto text; ok int := 0; falhas text := '';
begin
  -- Contas de teste (o gatilho cria o perfil sozinho, sempre como paciente)
  insert into auth.users (id, email, raw_user_meta_data) values
    (n, 'nutri@teste.invalid', '{"nome":"Nutri Teste","papel":"nutricionista"}'),
    (a, 'a@teste.invalid', '{"nome":"Paciente A"}'),
    (b, 'b@teste.invalid', '{"nome":"Paciente B"}'),
    (c, 'c@teste.invalid', '{"nome":"Paciente C"}'),
    (s, 's@teste.invalid', '{"nome":"Paciente Site","criar_ficha":true,"termos_versao":"2026-11"}'),
    (adm, 'admin@teste.invalid', '{"nome":"Admin Teste"}');

  -- 1. Ninguém vira nutricionista pelo cadastro
  select papel into texto from public.perfis where id = n;
  if texto = 'paciente' then ok := ok + 1; else falhas := falhas || ' [1 papel pelo cadastro]'; end if;

  update public.perfis set papel = 'nutricionista' where id = n;
  update public.perfis set papel = 'admin' where id = adm;

  -- 2. Cadastro pelo site cria a ficha de pré-cadastro ligada à conta
  select count(*) into qtd from public.pacientes where conta_id = s and situacao = 'pre-cadastro';
  if qtd = 1 then ok := ok + 1; else falhas := falhas || ' [2 ficha do cadastro pelo site]'; end if;

  -- Nutricionista cria fichas no consultório e convida A e B
  perform pg_temp.como(n);
  insert into public.pacientes (nome, situacao) values ('Paciente A', 'ativo') returning id into pa;
  insert into public.pacientes (nome, situacao) values ('Paciente B', 'ativo') returning id into pb;
  insert into public.pacientes (nome) values ('Paciente C') returning id into pc;
  insert into public.anotacoes_internas (paciente_id, dados) values (pa, '{"nota":"so a nutri ve"}');
  insert into public.dietas (paciente_id, nome, situacao) values (pa, 'Rascunho de A', 'rascunho'), (pa, 'Dieta de A', 'ativo'), (pb, 'Dieta de B', 'ativo');
  insert into public.consultas (paciente_id, inicio, fim) values (pa, '2030-01-10 10:00-03', '2030-01-10 11:00-03');
  codigo_a := public.criar_convite(pa);
  codigo_b := public.criar_convite(pb);
  codigo := public.criar_convite(pc);

  -- 3. Dois horários sobrepostos não entram
  begin
    insert into public.consultas (paciente_id, inicio, fim) values (pb, '2030-01-10 10:30-03', '2030-01-10 11:30-03');
    falhas := falhas || ' [3 horario duplicado entrou]';
  exception when exclusion_violation then ok := ok + 1;
  end;

  -- 4. Consulta cancelada libera o horário
  update public.consultas set situacao = 'cancelada' where paciente_id = pa;
  insert into public.consultas (paciente_id, inicio, fim) values (pb, '2030-01-10 10:30-03', '2030-01-10 11:30-03');
  ok := ok + 1;

  -- A e B ativam o acesso pelos convites
  perform pg_temp.como(a); perform public.aceitar_convite(codigo_a);
  perform pg_temp.como(b); perform public.aceitar_convite(codigo_b);

  -- 5. A vê só a própria ficha
  perform pg_temp.como(a);
  select count(*) into qtd from public.pacientes;
  if qtd = 1 then ok := ok + 1; else falhas := falhas || ' [5 A ve ' || qtd || ' fichas]'; end if;

  -- 6. A não vê anotações internas
  select count(*) into qtd from public.anotacoes_internas;
  if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [6 A ve anotacao interna]'; end if;

  -- 7. A vê só a dieta publicada dela (não o rascunho, não a de B)
  select count(*) into qtd from public.dietas;
  if qtd = 1 then ok := ok + 1; else falhas := falhas || ' [7 A ve ' || qtd || ' dietas]'; end if;

  -- 8. A não registra diário na ficha de B
  begin
    insert into public.diario (paciente_id, refeicao) values (pb, 'Almoço');
    falhas := falhas || ' [8 A escreveu no diario de B]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 9. A registra no próprio diário
  insert into public.diario (paciente_id, refeicao) values (pa, 'Almoço');
  ok := ok + 1;

  -- 10. A não se promove a nutricionista
  begin
    update public.perfis set papel = 'nutricionista' where id = a;
    falhas := falhas || ' [10 A mudou o proprio papel]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 11. A não lê convites
  begin
    select count(*) into qtd from public.convites;
    if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [11 A le convites]'; end if;
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 12. A envia foto só para a própria pasta
  insert into storage.objects (bucket_id, name) values ('diario', pa || '/prato.jpg');
  begin
    insert into storage.objects (bucket_id, name) values ('diario', pb || '/prato.jpg');
    falhas := falhas || ' [12 A enviou foto para a pasta de B]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 13. B não vê o diário nem as fotos de A
  perform pg_temp.como(b);
  select (select count(*) from public.diario) + (select count(*) from storage.objects) into qtd;
  if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [13 B ve dados de A]'; end if;

  -- 14. Visitante sem login não lê fichas, mas lê as configurações públicas
  perform pg_temp.como(null);
  begin
    select count(*) into qtd from public.pacientes;
    if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [14 anonimo le fichas]'; end if;
  exception when insufficient_privilege then ok := ok + 1;
  end;
  select count(*) into qtd from public.configuracoes;
  if qtd > 0 then ok := ok + 1; else falhas := falhas || ' [15 anonimo nao le configuracoes]'; end if;

  -- 16. Convite liga a conta C à ficha existente, sem criar outra
  perform pg_temp.como(c);
  perform public.aceitar_convite(codigo);
  perform pg_temp.como(null); execute 'reset role';
  select count(*) into qtd from public.pacientes where conta_id = c;
  if qtd = 1 and (select conta_id from public.pacientes where id = pc) = c then ok := ok + 1; else falhas := falhas || ' [16 convite]'; end if;

  -- 17. O mesmo convite não serve duas vezes
  perform pg_temp.como(b);
  begin
    perform public.aceitar_convite(codigo);
    falhas := falhas || ' [17 convite usado duas vezes]';
  exception when others then ok := ok + 1;
  end;

  -- 18. O admin técnico não lê fichas clínicas
  perform pg_temp.como(adm);
  select count(*) into qtd from public.pacientes;
  if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [18 admin le fichas]'; end if;

  -- 19. Admin bloqueia A: ela perde o acesso, e a ficha continua
  perform public.definir_situacao_conta(a, 'bloqueado');
  perform pg_temp.como(a);
  select count(*) into qtd from public.pacientes;
  execute 'reset role';
  if qtd = 0 and exists (select 1 from public.pacientes where id = pa) then ok := ok + 1; else falhas := falhas || ' [19 bloqueio]'; end if;

  -- 20. Paciente não bloqueia ninguém
  perform pg_temp.como(b);
  begin
    perform public.definir_situacao_conta(c, 'bloqueado');
    falhas := falhas || ' [20 paciente bloqueou conta]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 21. Só uma dieta em uso por paciente
  perform pg_temp.como(n);
  begin
    insert into public.dietas (paciente_id, nome, situacao) values (pa, 'Segunda ativa', 'ativo');
    falhas := falhas || ' [21 duas dietas ativas]';
  exception when unique_violation then ok := ok + 1;
  end;

  -- 23. B registra água na própria ficha
  perform pg_temp.como(b);
  insert into public.registros (paciente_id, tipo, dia, dados) values (pb, 'agua', current_date, '{"ml":300}');
  ok := ok + 1;

  -- 24. B não registra na ficha de C
  begin
    insert into public.registros (paciente_id, tipo, dia, dados) values (pc, 'agua', current_date, '{"ml":300}');
    falhas := falhas || ' [24 B registrou na ficha de C]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 25. C não vê os registros de B
  perform pg_temp.como(c);
  select count(*) into qtd from public.registros;
  if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [25 C ve registros de B]'; end if;

  -- 26. A nutricionista vê os registros das pacientes
  perform pg_temp.como(n);
  select count(*) into qtd from public.registros;
  if qtd >= 1 then ok := ok + 1; else falhas := falhas || ' [26 nutri ve ' || qtd || ' registros]'; end if;

  -- 27. Visitante envia o pré-cadastro: a ficha é criada, mas ele não lê nada de volta
  perform pg_temp.como(null);
  perform public.enviar_pre_cadastro('{"nome":"Visitante Teste","email":"v@teste.invalid","anotacoes":{"answers":{"objetivo":"teste"}}}');
  execute 'reset role';
  select count(*) into qtd from public.pacientes p join public.anotacoes_internas a on a.paciente_id = p.id where p.nome = 'Visitante Teste' and p.situacao = 'pre-cadastro';
  if qtd = 1 then ok := ok + 1; else falhas := falhas || ' [27 pre-cadastro]'; end if;

  -- 28. Paciente não exclui contas
  perform pg_temp.como(b);
  begin
    perform public.excluir_conta(c);
    falhas := falhas || ' [28 paciente excluiu conta]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 29. Material em rascunho não aparece para a paciente; o publicado aparece
  perform pg_temp.como(n);
  insert into public.materiais (titulo, texto, publicado) values ('Teste rascunho', 'x', false), ('Teste publicado', 'x', true);
  perform pg_temp.como(b);
  select count(*) into qtd from public.materiais where titulo like 'Teste %';
  if qtd = 1 then ok := ok + 1; else falhas := falhas || ' [29 B ve ' || qtd || ' materiais]'; end if;

  -- 30. Lançamento de B: B vê, C não
  perform pg_temp.como(n);
  insert into public.lancamentos (paciente_id, descricao, valor_centavos, vencimento) values (pb, 'Teste', 10000, current_date);
  perform pg_temp.como(c);
  select count(*) into qtd from public.lancamentos;
  perform pg_temp.como(b);
  if qtd = 0 and (select count(*) from public.lancamentos) = 1 then ok := ok + 1; else falhas := falhas || ' [30 financeiro]'; end if;

  -- 31. B não registra documento na ficha de C
  begin
    insert into public.documentos (paciente_id, nome, caminho) values (pc, 'x', pc || '/x.pdf');
    falhas := falhas || ' [31 B registrou documento de C]';
  exception when insufficient_privilege then ok := ok + 1;
  end;

  -- 32. A paciente não lê o histórico das dietas
  select count(*) into qtd from public.dietas_versoes;
  if qtd = 0 then ok := ok + 1; else falhas := falhas || ' [32 B le versoes]'; end if;

  -- 22. As mudanças ficam registradas, sem o conteúdo
  execute 'reset role';
  select count(*) into qtd from public.registro where tabela = 'pacientes';
  if qtd >= 3 then ok := ok + 1; else falhas := falhas || ' [22 registro]'; end if;

  execute 'reset role';
  if falhas = '' then
    raise exception 'RESULTADO: % de 32 testes passaram. Nada foi gravado (transacao desfeita).', ok;
  else
    raise exception 'RESULTADO: FALHOU em%. Passaram %. Nada foi gravado.', falhas, ok;
  end if;
end $$;
