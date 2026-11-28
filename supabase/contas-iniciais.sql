-- Papéis das três contas iniciais e a ficha de demonstração da Ana.
-- As contas (e-mail e senha) são criadas antes em Authentication → Users → Add user.
-- Pode rodar de novo: atualiza o que já existe e não duplica a ficha.
-- Os dados da Ana são fictícios, para testes e demonstração.

do $$
declare
  v_carol uuid := (select id from auth.users where email = 'carolynepereira.consultorio@gmail.com');
  v_admin uuid := (select id from auth.users where email = 'admin@nutri.com');
  v_ana   uuid := (select id from auth.users where email = 'ana.beatriz@teste.com');
  v_ficha uuid;
  d text[] := array[
    to_char(now() - interval '6 months', 'YYYY-MM-DD'),
    to_char(now() - interval '4 months', 'YYYY-MM-DD'),
    to_char(now() - interval '2 months', 'YYYY-MM-DD'),
    to_char(now() - interval '1 month',  'YYYY-MM-DD'),
    to_char(now(), 'YYYY-MM-DD')
  ];
begin
  if v_carol is null or v_admin is null or v_ana is null then
    raise exception 'Crie as três contas em Authentication → Users antes de rodar.';
  end if;

  update public.perfis set papel = 'nutricionista', situacao = 'ativo', nome = 'Carolyne Pereira',
    nome_curto = 'Carolyne', crn = 'CRN9 30224', telefone = '(31) 97131-0562'
  where id = v_carol;

  update public.perfis set papel = 'admin', situacao = 'ativo', nome = 'Administração' where id = v_admin;

  update public.perfis set papel = 'paciente', situacao = 'ativo', nome = 'Ana Beatriz (demo)' where id = v_ana;

  select id into v_ficha from public.pacientes where conta_id = v_ana;
  if v_ficha is null then
    insert into public.pacientes (conta_id, nome, situacao, origem, nascimento, telefone, email)
    values (v_ana, 'Ana Beatriz Moreira (demo)', 'ativo', 'presencial', '1991-03-14', '(31) 90000-0001', 'ana.beatriz@teste.com')
    returning id into v_ficha;
  end if;

  -- O que a paciente pode ver: medidas, exames, intestino e hidratação.
  update public.pacientes set
    nome = 'Ana Beatriz Moreira (demo)',
    situacao = 'ativo',
    atualizado_em = now(),
    dados = jsonb_build_object(
      'demo', true,
      'profession', 'Professora',
      'heightCm', 165,
      'goal', 'Emagrecimento e controle da SOP',
      'measurements', jsonb_build_array(
        jsonb_build_object('id', 'm1', 'date', d[1], 'values', jsonb_build_object('peso', 78.4, 'altura', 1.65, 'gordura', 34, 'musculo', 27.1, 'cinturaMinima', 92, 'quadril', 110)),
        jsonb_build_object('id', 'm2', 'date', d[2], 'values', jsonb_build_object('peso', 75.9, 'altura', 1.65, 'gordura', 32.5, 'musculo', 27.9, 'cinturaMinima', 89, 'quadril', 108)),
        jsonb_build_object('id', 'm3', 'date', d[3], 'values', jsonb_build_object('peso', 73.8, 'altura', 1.65, 'gordura', 31, 'musculo', 28.6, 'cinturaMinima', 86, 'quadril', 106)),
        jsonb_build_object('id', 'm4', 'date', d[5], 'values', jsonb_build_object('peso', 72.1, 'altura', 1.65, 'gordura', 29.8, 'musculo', 29.2, 'visceral', 11, 'idadeCorporal', 37, 'agua', 49.5, 'ossea', 2.4, 'cinturaMinima', 84, 'quadril', 105))
      ),
      'exams', jsonb_build_array(
        jsonb_build_object('id', 'e1', 'date', d[1], 'values', jsonb_build_object('hemoglobina-glicada', '6,1', 'glicemia-jejum', '104', 'insulina-jejum', '16', 'ferritina', '38', 'vitamina-d', '22', 'triglicerideos', '180', 'tsh', '2,1')),
        jsonb_build_object('id', 'e2', 'date', d[4], 'values', jsonb_build_object('hemoglobina-glicada', '5,5', 'glicemia-jejum', '93', 'insulina-jejum', '9', 'ferritina', '62', 'vitamina-d', '34', 'triglicerideos', '120', 'tsh', '2,3'))
      ),
      'bowel', jsonb_build_array(
        jsonb_build_object('id', 'i1', 'date', d[1], 'bristol', 2, 'urine', 5, 'weightKg', 78.4),
        jsonb_build_object('id', 'i2', 'date', d[5], 'bristol', 4, 'urine', 3, 'weightKg', 72.1)
      ),
      'payments', jsonb_build_array(
        jsonb_build_object('id', 'f1', 'date', d[1], 'description', 'Primeira consulta', 'amount', '350,00', 'method', 'Pix', 'paid', true),
        jsonb_build_object('id', 'f2', 'date', d[4], 'description', 'Retorno', 'amount', '200,00', 'method', 'Pix', 'paid', true)
      )
    )
  where id = v_ficha;

  -- Prontuário e observações: só a nutricionista vê.
  insert into public.anotacoes_internas (paciente_id, dados)
  values (v_ficha, jsonb_build_object(
    'notes', 'Prefere refeições rápidas no almoço.',
    'record', jsonb_build_object(
      'cadastro.queixa', 'Dificuldade para emagrecer e ciclos irregulares',
      'cadastro.primeiraConsulta', d[1],
      'anamnese.patologias', 'SOP',
      'anamnese.medicamentos', 'Metformina 500 mg',
      'anamnese.alergias', 'Nenhuma',
      'anamnese.intolerancias', 'Lactose',
      'anamnese.pratica', 'Sim',
      'anamnese.modalidade', 'Musculação, 3x por semana',
      'anamnese.horasSono', 'Entre 6 e 7 horas',
      'inquerito.gosta', 'Frutas, café, frango',
      'inquerito.naoGosta', 'Fígado, jiló',
      'mulher.sop.confirmado', 'Sim',
      'mulher.sop.ciclos', 'Sim',
      'mulher.sop.resistencia', 'Sim',
      'mapa.glicemico.Vontade de doce', '4',
      'mapa.hormonal.Ciclo irregular', '4'
    )))
  on conflict (paciente_id) do update set dados = excluded.dados, atualizado_em = now();

  -- Uma consulta passada e a próxima (daqui a 5 dias, 14h30).
  if not exists (select 1 from public.consultas where paciente_id = v_ficha) then
    insert into public.consultas (paciente_id, inicio, fim, tipo, modalidade, situacao) values
      (v_ficha, (current_date - 30 + time '10:00') at time zone 'America/Sao_Paulo', (current_date - 30 + time '11:00') at time zone 'America/Sao_Paulo', 'retorno', 'presencial', 'concluida'),
      (v_ficha, (current_date + 5 + time '14:30') at time zone 'America/Sao_Paulo', (current_date + 5 + time '15:30') at time zone 'America/Sao_Paulo', 'retorno', 'online', 'confirmada');
  end if;
end $$;

-- Confere o resultado.
select u.email, p.papel, p.situacao, p.nome, f.nome as ficha
from auth.users u
join public.perfis p on p.id = u.id
left join public.pacientes f on f.conta_id = u.id
where u.email in ('carolynepereira.consultorio@gmail.com', 'admin@nutri.com', 'ana.beatriz@teste.com');
