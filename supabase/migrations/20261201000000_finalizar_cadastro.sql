-- Finalizar cadastro (01/12/2026): quem entra pelo Google ou pela Apple completa nome, CPF e celular
-- e aceita os termos numa janela, no primeiro acesso. Substitui aceitar_termos no site.
-- Na ficha de pré-cadastro, os dados são atualizados; numa ficha já em atendimento, só completa o que estiver vazio
-- (o que a nutricionista registrou não é trocado pela paciente).

create or replace function public.finalizar_cadastro(
  p_nome text, p_cpf text, p_telefone text, p_versao text, p_novidades boolean default false
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_nome text := left(trim(coalesce(p_nome, '')), 200);
  v_cpf text := nullif(left(regexp_replace(coalesce(p_cpf, ''), '\D', '', 'g'), 11), '');
  v_telefone text := nullif(left(trim(coalesce(p_telefone, '')), 30), '');
begin
  if auth.uid() is null then raise exception 'sem login' using errcode = '42501'; end if;
  if v_nome = '' then raise exception 'informe o nome'; end if;
  if coalesce(trim(p_versao), '') = '' then raise exception 'informe a versao dos termos'; end if;

  update public.perfis
  set nome = v_nome, telefone = coalesce(v_telefone, telefone),
      aceite_termos_versao = left(trim(p_versao), 20), aceite_termos_em = now(), aceita_novidades = coalesce(p_novidades, false)
  where id = auth.uid();

  update public.pacientes
  set nome = case when situacao = 'pre-cadastro' then v_nome else nome end,
      cpf = case when situacao = 'pre-cadastro' then coalesce(v_cpf, cpf) else coalesce(cpf, v_cpf) end,
      telefone = case when situacao = 'pre-cadastro' then coalesce(v_telefone, telefone) else coalesce(telefone, v_telefone) end,
      atualizado_em = now()
  where conta_id = auth.uid();
end $$;

revoke all on function public.finalizar_cadastro(text, text, text, text, boolean) from public, anon;
grant execute on function public.finalizar_cadastro(text, text, text, text, boolean) to authenticated;
-- aceitar_termos fica no banco por enquanto (a versão publicada antes desta ainda chama); pode sair depois.
