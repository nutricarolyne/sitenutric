-- Ajustes para o site usar o banco de verdade (28/11/2026).

-- E-mail no perfil: o admin precisa ver o e-mail de cada conta, e auth.users não sai pela API.
alter table public.perfis add column if not exists email text;
update public.perfis p set email = u.email from auth.users u where u.id = p.id and p.email is distinct from u.email;

-- Conta nova: agora guarda também o e-mail e, no cadastro pelo site, o CPF na ficha.
create or replace function public.ao_criar_conta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, email, nome, telefone, aceite_termos_versao, aceite_termos_em, aceita_novidades)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'nome',
    new.raw_user_meta_data ->> 'telefone',
    new.raw_user_meta_data ->> 'termos_versao',
    case when new.raw_user_meta_data ? 'termos_versao' then now() end,
    coalesce((new.raw_user_meta_data ->> 'aceita_novidades')::boolean, false)
  );
  if coalesce((new.raw_user_meta_data ->> 'criar_ficha')::boolean, false) then
    insert into public.pacientes (conta_id, nome, situacao, origem, cpf, telefone, email)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', new.email), 'pre-cadastro', 'link',
      new.raw_user_meta_data ->> 'cpf', new.raw_user_meta_data ->> 'telefone', new.email);
  end if;
  return new;
end $$;

-- Troca de e-mail no login acompanha o perfil.
create or replace function public.ao_mudar_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.perfis set email = new.email where id = new.id;
  return new;
end $$;

drop trigger if exists ao_mudar_email on auth.users;
create trigger ao_mudar_email after update of email on auth.users
  for each row execute function public.ao_mudar_email();

-- Questionário pré-consulta, enviado sem login pela página /pre-cadastro.
-- Cria só a ficha de pré-cadastro (e as respostas, que ficam nas anotações da nutricionista).
-- Não devolve nada: quem envia não consegue ler a ficha depois.
create or replace function public.enviar_pre_cadastro(p_ficha jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if octet_length(p_ficha::text) > 200000 then raise exception 'questionario grande demais'; end if;
  if coalesce(trim(p_ficha ->> 'nome'), '') = '' then raise exception 'informe o nome'; end if;
  insert into public.pacientes (nome, situacao, origem, nascimento, cpf, telefone, email, dados)
  values (
    left(trim(p_ficha ->> 'nome'), 200),
    'pre-cadastro',
    'link',
    nullif(p_ficha ->> 'nascimento', '')::date,
    left(p_ficha ->> 'cpf', 20),
    left(p_ficha ->> 'telefone', 30),
    left(lower(p_ficha ->> 'email'), 200),
    coalesce(p_ficha -> 'dados', '{}'::jsonb)
  )
  returning id into v_id;
  insert into public.anotacoes_internas (paciente_id, dados) values (v_id, coalesce(p_ficha -> 'anotacoes', '{}'::jsonb));
end $$;

-- Excluir uma conta (só o acesso). A ficha fica, sem dona (conta_id vira null).
create or replace function public.excluir_conta(p_conta uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if interno.meu_papel() is distinct from 'admin' then raise exception 'sem permissao' using errcode = '42501'; end if;
  if p_conta = auth.uid() then raise exception 'nao da para excluir a propria conta'; end if;
  delete from auth.users where id = p_conta;
end $$;

-- Números para a visão geral do admin, sem abrir as fichas.
create or replace function public.resumo_admin() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if interno.meu_papel() is distinct from 'admin' then raise exception 'sem permissao' using errcode = '42501'; end if;
  return jsonb_build_object(
    'pacientes', (select count(*) from public.pacientes),
    'pre_cadastros', (select count(*) from public.pacientes where situacao = 'pre-cadastro'),
    'com_acesso', (select count(*) from public.pacientes where conta_id is not null)
  );
end $$;

revoke all on function public.enviar_pre_cadastro(jsonb), public.excluir_conta(uuid), public.resumo_admin() from public;
revoke all on function public.ao_mudar_email() from public, anon, authenticated;
grant execute on function public.enviar_pre_cadastro(jsonb) to anon, authenticated;
grant execute on function public.excluir_conta(uuid), public.resumo_admin() to authenticated;
