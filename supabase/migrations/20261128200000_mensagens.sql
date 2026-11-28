-- Chat entre a paciente e a nutricionista dentro do app (28/11/2026).
-- A paciente lê e escreve só na conversa dela; a nutricionista vê e responde todas.
-- Ninguém edita o texto depois de enviado: só a marca de lida muda.

create table public.mensagens (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  autor text not null check (autor in ('paciente', 'nutricionista')),
  texto text not null check (char_length(btrim(texto)) between 1 and 2000),
  criada_em timestamptz not null default now(),
  lida_em timestamptz
);

create index mensagens_paciente_data on public.mensagens (paciente_id, criada_em);

alter table public.mensagens enable row level security;

create policy mensagens_nutri_ler on public.mensagens for select to authenticated using (interno.sou_nutri());
create policy mensagens_nutri_enviar on public.mensagens for insert to authenticated
  with check (interno.sou_nutri() and autor = 'nutricionista');
create policy mensagens_nutri_marcar_lida on public.mensagens for update to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy mensagens_nutri_apagar on public.mensagens for delete to authenticated using (interno.sou_nutri());
create policy mensagens_ler_as_proprias on public.mensagens for select to authenticated
  using (paciente_id = interno.minha_ficha());
create policy mensagens_enviar on public.mensagens for insert to authenticated
  with check (paciente_id = interno.minha_ficha() and autor = 'paciente');
-- A paciente só marca como lidas as mensagens da nutricionista na conversa dela.
create policy mensagens_marcar_lida on public.mensagens for update to authenticated
  using (paciente_id = interno.minha_ficha() and autor = 'nutricionista')
  with check (paciente_id = interno.minha_ficha() and autor = 'nutricionista');

grant select, insert on public.mensagens to authenticated;
grant update (lida_em) on public.mensagens to authenticated;
grant delete on public.mensagens to authenticated;

create trigger registrar after insert or update or delete on public.mensagens
  for each row execute function public.registrar();

-- Mensagens chegam na hora (Realtime), respeitando as mesmas regras acima.
alter publication supabase_realtime add table public.mensagens;
