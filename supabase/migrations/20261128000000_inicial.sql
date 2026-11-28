-- Estrutura inicial do banco (Supabase / PostgreSQL), projeto em São Paulo (sa-east-1).
-- Uma nutricionista (a Carolyne), as pacientes e o admin técnico.
-- Toda tabela tem RLS: cada pessoa só lê e grava o que a regra deixa, e quem decide é o banco, não a tela.

-- Funções usadas só pelas regras ficam no schema "interno", que não aparece na API.
create schema interno;
grant usage on schema interno to authenticated;

-- ============================================================
-- Contas (perfil de quem entra). O login em si fica em auth.users, do Supabase.
-- ============================================================
create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  papel text not null default 'paciente' check (papel in ('admin', 'nutricionista', 'paciente')),
  situacao text not null default 'ativo' check (situacao in ('ativo', 'bloqueado')),
  nome text,
  nome_curto text,
  telefone text,
  crn text,
  aceite_termos_versao text,
  aceite_termos_em timestamptz,
  aceita_novidades boolean not null default false,
  criado_em timestamptz not null default now()
);

-- Ficha clínica. Separada da conta: dá para cadastrar a paciente no consultório antes de ela ter login.
create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  conta_id uuid unique references public.perfis (id) on delete set null,
  nome text not null,
  situacao text not null default 'pre-cadastro' check (situacao in ('pre-cadastro', 'ativo', 'inativo')),
  origem text not null default 'presencial' check (origem in ('presencial', 'link')),
  nascimento date,
  cpf text,
  telefone text,
  email text,
  -- O resto da ficha (abas do prontuário, medidas, exames digitados...), no formato que as telas já usam.
  dados jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Anotações que só a nutricionista vê. Ficam numa tabela à parte para nunca irem junto com a ficha da paciente.
create table public.anotacoes_internas (
  paciente_id uuid primary key references public.pacientes (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

-- Convite de ativação: uso único, com validade. Guarda só o hash do código.
create table public.convites (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  codigo_hash text not null unique,
  expira_em timestamptz not null,
  usado_em timestamptz,
  criado_por uuid references public.perfis (id) on delete set null,
  criado_em timestamptz not null default now()
);

create table public.consultas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  inicio timestamptz not null,
  fim timestamptz not null,
  tipo text not null default 'retorno' check (tipo in ('primeira', 'retorno')),
  modalidade text not null default 'presencial' check (modalidade in ('presencial', 'online')),
  situacao text not null default 'agendada' check (situacao in ('solicitada', 'agendada', 'confirmada', 'concluida', 'cancelada')),
  observacoes text,
  criado_em timestamptz not null default now(),
  check (fim > inicio),
  -- Dois horários ocupados não se sobrepõem, nem quando duas pessoas marcam ao mesmo tempo.
  constraint consultas_sem_conflito exclude using gist (tstzrange(inicio, fim, '[)') with &&)
    where (situacao in ('solicitada', 'agendada', 'confirmada'))
);

-- Dietas. Sem paciente, é um modelo.
create table public.dietas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references public.pacientes (id) on delete cascade,
  nome text not null,
  situacao text not null default 'rascunho' check (situacao in ('rascunho', 'ativo', 'arquivado')),
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
-- Só uma dieta em uso por paciente.
create unique index dietas_uma_ativa on public.dietas (paciente_id) where situacao = 'ativo';

create table public.modelos_refeicao (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  dados jsonb not null,
  criado_em timestamptz not null default now()
);

create table public.alimentos (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,
  rotulo text not null
);

-- Diário alimentar. A foto fica no Storage privado (bucket "diario"), aqui só o caminho.
create table public.diario (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  criado_em timestamptz not null default now(),
  refeicao text not null,
  observacao text,
  foto_caminho text,
  -- Estimativa da IA: sempre marcada como estimativa, nunca como valor exato.
  analise_ia jsonb,
  retorno_nutricionista text
);

-- Configurações do site (cadastro aberto, IA ligada, aparência). Leitura pública; só o admin muda.
create table public.configuracoes (
  chave text primary key,
  valor jsonb not null,
  atualizado_em timestamptz not null default now()
);
insert into public.configuracoes (chave, valor) values
  ('cadastro_pacientes', 'true'),
  ('analise_ia', 'true'),
  ('aparencia', '{"paleta": "rose", "tema": "light"}');

-- Registro de alterações: quem, o quê, quando. Sem o conteúdo, para não espalhar dado de saúde.
create table public.registro (
  id bigint generated always as identity primary key,
  autor uuid,
  acao text not null,
  tabela text not null,
  registro_id text,
  em timestamptz not null default now()
);

-- ============================================================
-- Funções de apoio às regras. security definer: leem o perfil sem esbarrar na própria RLS.
-- ============================================================
create function interno.meu_papel() returns text
language sql stable security definer set search_path = '' as $$
  select papel from public.perfis where id = auth.uid() and situacao = 'ativo'
$$;

create function interno.sou_nutri() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select papel = 'nutricionista' from public.perfis where id = auth.uid() and situacao = 'ativo'), false)
$$;

create function interno.minha_ficha() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id from public.pacientes p
  join public.perfis c on c.id = p.conta_id and c.situacao = 'ativo'
  where p.conta_id = auth.uid()
$$;

-- Conta nova: cria o perfil como paciente. O papel nunca vem do cadastro: só o banco promove alguém.
-- Quem se cadastra pelo site (criar_ficha = true) ganha uma ficha de pré-cadastro; quem chega por convite, não.
create function public.ao_criar_conta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, telefone, aceite_termos_versao, aceite_termos_em, aceita_novidades)
  values (
    new.id,
    new.raw_user_meta_data ->> 'nome',
    new.raw_user_meta_data ->> 'telefone',
    new.raw_user_meta_data ->> 'termos_versao',
    case when new.raw_user_meta_data ? 'termos_versao' then now() end,
    coalesce((new.raw_user_meta_data ->> 'aceita_novidades')::boolean, false)
  );
  if coalesce((new.raw_user_meta_data ->> 'criar_ficha')::boolean, false) then
    insert into public.pacientes (conta_id, nome, situacao, origem, telefone, email)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', new.email), 'pre-cadastro', 'link', new.raw_user_meta_data ->> 'telefone', new.email);
  end if;
  return new;
end $$;

create trigger ao_criar_conta after insert on auth.users
  for each row execute function public.ao_criar_conta();

-- Convite: a nutricionista gera um código para a ficha e manda o link (WhatsApp ou e-mail).
create function public.criar_convite(p_paciente uuid, p_dias int default 7) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_codigo text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if not interno.sou_nutri() then raise exception 'sem permissao' using errcode = '42501'; end if;
  if exists (select 1 from public.pacientes where id = p_paciente and conta_id is not null) then
    raise exception 'a ficha ja tem conta';
  end if;
  insert into public.convites (paciente_id, codigo_hash, expira_em, criado_por)
  values (p_paciente, encode(extensions.digest(v_codigo, 'sha256'), 'hex'), now() + make_interval(days => p_dias), auth.uid());
  return v_codigo;
end $$;

-- A paciente, já logada, usa o código: a conta dela passa a ser a dona da ficha. Sem duplicar ficha.
create function public.aceitar_convite(p_codigo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_convite public.convites;
begin
  if auth.uid() is null then raise exception 'entre na sua conta primeiro' using errcode = '42501'; end if;
  select * into v_convite from public.convites
  where codigo_hash = encode(extensions.digest(p_codigo, 'sha256'), 'hex')
  for update;
  if v_convite.id is null or v_convite.usado_em is not null or v_convite.expira_em < now() then
    raise exception 'convite invalido ou vencido';
  end if;
  if exists (select 1 from public.pacientes where conta_id = auth.uid()) then
    raise exception 'esta conta ja tem uma ficha';
  end if;
  update public.pacientes set conta_id = auth.uid(), situacao = 'ativo', atualizado_em = now()
  where id = v_convite.paciente_id and conta_id is null;
  if not found then raise exception 'a ficha ja tem conta'; end if;
  update public.convites set usado_em = now() where id = v_convite.id;
  return v_convite.paciente_id;
end $$;

-- Admin bloqueia ou libera uma conta. Bloquear não apaga ficha nem histórico.
create function public.definir_situacao_conta(p_conta uuid, p_situacao text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if interno.meu_papel() is distinct from 'admin' then raise exception 'sem permissao' using errcode = '42501'; end if;
  if p_conta = auth.uid() then raise exception 'nao da para mudar a propria conta'; end if;
  update public.perfis set situacao = p_situacao where id = p_conta;
end $$;

-- Registro automático das mudanças nas tabelas clínicas.
create function public.registrar() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.registro (autor, acao, tabela, registro_id)
  values (auth.uid(), lower(tg_op), tg_table_name, (case when tg_op = 'DELETE' then old.id else new.id end)::text);
  return case when tg_op = 'DELETE' then old else new end;
end $$;

create trigger registrar after insert or update or delete on public.pacientes for each row execute function public.registrar();
create trigger registrar after insert or update or delete on public.consultas for each row execute function public.registrar();
create trigger registrar after insert or update or delete on public.dietas for each row execute function public.registrar();
create trigger registrar after insert or update or delete on public.diario for each row execute function public.registrar();

-- ============================================================
-- RLS: liga a trava em todas as tabelas
-- ============================================================
alter table public.perfis enable row level security;
alter table public.pacientes enable row level security;
alter table public.anotacoes_internas enable row level security;
alter table public.convites enable row level security;
alter table public.consultas enable row level security;
alter table public.dietas enable row level security;
alter table public.modelos_refeicao enable row level security;
alter table public.alimentos enable row level security;
alter table public.diario enable row level security;
alter table public.configuracoes enable row level security;
alter table public.registro enable row level security;

-- Perfis: cada um vê o seu; a nutricionista vê o das pacientes; o admin vê todos.
create policy perfis_ler on public.perfis for select to authenticated
  using (id = auth.uid() or interno.sou_nutri() or interno.meu_papel() = 'admin');
-- A paciente lê o perfil da nutricionista (nome, CRN e WhatsApp na área dela).
create policy perfis_ler_nutri on public.perfis for select to authenticated
  using (papel = 'nutricionista');
create policy perfis_editar_o_proprio on public.perfis for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Fichas: a nutricionista faz tudo; a paciente só lê a própria.
create policy pacientes_nutri on public.pacientes for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy pacientes_a_propria on public.pacientes for select to authenticated
  using (id = interno.minha_ficha());

create policy anotacoes_nutri on public.anotacoes_internas for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());

-- Convites: só pelas funções acima. Nenhuma política = ninguém lê a tabela pela API.

create policy consultas_nutri on public.consultas for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy consultas_a_propria on public.consultas for select to authenticated
  using (paciente_id = interno.minha_ficha());

create policy dietas_nutri on public.dietas for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
-- A paciente só vê a dieta publicada (em uso). Rascunho e modelo ficam com a nutricionista.
create policy dietas_a_publicada on public.dietas for select to authenticated
  using (paciente_id = interno.minha_ficha() and situacao = 'ativo');

create policy modelos_nutri on public.modelos_refeicao for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy alimentos_nutri on public.alimentos for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());

create policy diario_nutri on public.diario for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy diario_ler_o_proprio on public.diario for select to authenticated
  using (paciente_id = interno.minha_ficha());
create policy diario_registrar on public.diario for insert to authenticated
  with check (paciente_id = interno.minha_ficha() and retorno_nutricionista is null);
create policy diario_apagar_o_proprio on public.diario for delete to authenticated
  using (paciente_id = interno.minha_ficha());

create policy configuracoes_ler on public.configuracoes for select to anon, authenticated using (true);
create policy configuracoes_admin on public.configuracoes for all to authenticated
  using (interno.meu_papel() = 'admin') with check (interno.meu_papel() = 'admin');

create policy registro_admin on public.registro for select to authenticated
  using (interno.meu_papel() = 'admin');

-- ============================================================
-- Acesso pela API (Data API). Novas tabelas não ficam expostas sozinhas: libera só o necessário.
-- ============================================================
grant select on public.configuracoes to anon;
grant select, insert, update, delete on
  public.pacientes, public.anotacoes_internas, public.consultas, public.dietas,
  public.modelos_refeicao, public.alimentos, public.diario, public.configuracoes
  to authenticated;
grant select on public.perfis, public.registro to authenticated;
-- No próprio perfil, só estes campos mudam. Papel e situação, nunca pela API.
grant update (nome, nome_curto, telefone, crn, aceita_novidades) on public.perfis to authenticated;

revoke all on function public.criar_convite(uuid, int) from public, anon;
revoke all on function public.aceitar_convite(text) from public, anon;
revoke all on function public.definir_situacao_conta(uuid, text) from public, anon;
grant execute on function public.criar_convite(uuid, int), public.aceitar_convite(text), public.definir_situacao_conta(uuid, text) to authenticated;
revoke all on function public.ao_criar_conta(), public.registrar() from public, anon, authenticated;
-- As funções das regras: só quem está logado usa (as regras rodam com o papel de quem consulta).
revoke all on function interno.meu_papel(), interno.sou_nutri(), interno.minha_ficha() from public, anon;
grant execute on function interno.meu_papel(), interno.sou_nutri(), interno.minha_ficha() to authenticated;

-- ============================================================
-- Arquivos privados: fotos do diário e exames. Caminho = <id da ficha>/<arquivo>.
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('diario', 'diario', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('exames', 'exames', false, 15728640, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy arquivos_nutri on storage.objects for all to authenticated
  using (bucket_id in ('diario', 'exames') and interno.sou_nutri())
  with check (bucket_id in ('diario', 'exames') and interno.sou_nutri());
create policy arquivos_paciente_ler on storage.objects for select to authenticated
  using (bucket_id in ('diario', 'exames') and (storage.foldername(name))[1] = interno.minha_ficha()::text);
create policy arquivos_paciente_enviar on storage.objects for insert to authenticated
  with check (bucket_id in ('diario', 'exames') and (storage.foldername(name))[1] = interno.minha_ficha()::text);
create policy arquivos_paciente_apagar_diario on storage.objects for delete to authenticated
  using (bucket_id = 'diario' and (storage.foldername(name))[1] = interno.minha_ficha()::text);
