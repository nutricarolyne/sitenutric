-- Permissões das funções do servidor (Edge Functions).
-- O projeto não libera tabela nova na API sozinho; as migrações anteriores liberaram só para quem está logado
-- (authenticated). A função analisar-prato entra com a chave secreta (papel service_role) e recebia 403 ao ler
-- perfis e configuracoes, tratando toda conta como bloqueada. Libera só o que ela usa.
grant select on public.perfis, public.configuracoes to service_role;
grant select, insert on public.uso_ia to service_role;
grant usage on sequence public.uso_ia_id_seq to service_role;
