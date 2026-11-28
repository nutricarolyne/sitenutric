-- Contagem de uso da análise por IA, para o limite por conta (15 a cada 10 minutos).
-- Só a função do servidor (analisar-prato) grava e lê; sem políticas, ninguém acessa pela API.
create table public.uso_ia (
  id bigint generated always as identity primary key,
  conta uuid not null references auth.users (id) on delete cascade,
  em timestamptz not null default now()
);
create index uso_ia_conta_em on public.uso_ia (conta, em desc);
alter table public.uso_ia enable row level security;
