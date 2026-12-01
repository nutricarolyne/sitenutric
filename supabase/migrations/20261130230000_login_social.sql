-- Entrar com Google e com Apple (30/11/2026).
-- Quem já tem conta com o mesmo e-mail: o Supabase liga o Google/Apple à conta existente (não passa por aqui).
-- Conta nova pelo Google/Apple vale como cadastro pelo site: respeita "Pacientes podem criar conta",
-- pega o nome do Google e abre a ficha de pré-cadastro. Os termos são aceitos no primeiro acesso (aceitar_termos).

create or replace function public.ao_criar_conta() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_social boolean := coalesce(new.raw_app_meta_data ->> 'provider', 'email') in ('google', 'apple');
  v_nome text := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), '')
  );
begin
  -- Cadastros fechados: o Supabase devolve erro ao site, que mostra o aviso.
  if v_social and (select valor from public.configuracoes where chave = 'cadastro_pacientes') = 'false'::jsonb then
    raise exception 'cadastros pelo site fechados';
  end if;

  insert into public.perfis (id, email, nome, telefone, aceite_termos_versao, aceite_termos_em, aceita_novidades)
  values (
    new.id,
    new.email,
    v_nome,
    new.raw_user_meta_data ->> 'telefone',
    new.raw_user_meta_data ->> 'termos_versao',
    case when new.raw_user_meta_data ? 'termos_versao' then now() end,
    coalesce((new.raw_user_meta_data ->> 'aceita_novidades')::boolean, false)
  );
  if v_social or coalesce((new.raw_user_meta_data ->> 'criar_ficha')::boolean, false) then
    insert into public.pacientes (conta_id, nome, situacao, origem, cpf, telefone, email)
    values (new.id, coalesce(v_nome, new.email), 'pre-cadastro', 'link',
      new.raw_user_meta_data ->> 'cpf', new.raw_user_meta_data ->> 'telefone', new.email);
  end if;
  return new;
end $$;

-- A própria conta registra o aceite dos termos (primeiro acesso pelo Google/Apple).
create or replace function public.aceitar_termos(p_versao text, p_novidades boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem login' using errcode = '42501'; end if;
  if coalesce(trim(p_versao), '') = '' then raise exception 'informe a versao dos termos'; end if;
  update public.perfis
  set aceite_termos_versao = left(trim(p_versao), 20), aceite_termos_em = now(), aceita_novidades = coalesce(p_novidades, false)
  where id = auth.uid();
end $$;

revoke all on function public.aceitar_termos(text, boolean) from public, anon;
grant execute on function public.aceitar_termos(text, boolean) to authenticated;
