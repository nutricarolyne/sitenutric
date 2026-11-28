-- Registros que a própria paciente faz no app (28/11/2026):
-- água, refeições feitas, lista de compras, ciclo e sintomas, gestação, intestino e hábitos.
-- A paciente grava e apaga só os dela; a nutricionista lê e acompanha todos.

create table public.registros (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  tipo text not null check (tipo in ('agua', 'refeicao', 'compras', 'ciclo', 'gestacao', 'intestino')),
  -- Dia a que o registro se refere (horário de Brasília, como a paciente vê).
  dia date not null,
  dados jsonb not null default '{}'::jsonb check (octet_length(dados::text) < 50000),
  criado_em timestamptz not null default now()
);

create index registros_paciente_dia on public.registros (paciente_id, dia desc);

alter table public.registros enable row level security;

create policy registros_nutri on public.registros for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy registros_ler_os_proprios on public.registros for select to authenticated
  using (paciente_id = interno.minha_ficha());
create policy registros_gravar_os_proprios on public.registros for insert to authenticated
  with check (paciente_id = interno.minha_ficha());
create policy registros_mudar_os_proprios on public.registros for update to authenticated
  using (paciente_id = interno.minha_ficha()) with check (paciente_id = interno.minha_ficha());
create policy registros_apagar_os_proprios on public.registros for delete to authenticated
  using (paciente_id = interno.minha_ficha());

grant select, insert, update, delete on public.registros to authenticated;

create trigger registrar after insert or update or delete on public.registros
  for each row execute function public.registrar();
