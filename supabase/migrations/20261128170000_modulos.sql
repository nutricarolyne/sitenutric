-- Módulos que completam o uso real (28/11/2026):
-- agenda com pedidos da paciente, documentos e exames com arquivo, materiais, financeiro,
-- histórico das dietas e o "completar perfil" da paciente.

-- ============================================================
-- Agenda: disponibilidade da Carolyne e pedidos da paciente
-- ============================================================

-- A disponibilidade fica nas configurações (leitura pública, como o resto). Só a nutricionista muda.
insert into public.configuracoes (chave, valor) values ('agenda', '{
  "duracaoMin": 60,
  "dias": [1, 2, 3, 4, 5],
  "inicio": "08:00",
  "fim": "18:00",
  "antecedenciaHoras": 24,
  "cancelamentoHoras": 24,
  "diasAFrente": 30,
  "modalidades": ["presencial", "online"],
  "bloqueios": []
}') on conflict (chave) do nothing;

create policy configuracoes_nutri_agenda on public.configuracoes for all to authenticated
  using (chave = 'agenda' and interno.sou_nutri()) with check (chave = 'agenda' and interno.sou_nutri());

create or replace function interno.config_agenda() returns jsonb
language sql stable security definer set search_path = '' as $$
  select valor from public.configuracoes where chave = 'agenda'
$$;
grant execute on function interno.config_agenda() to authenticated;

-- Horários já ocupados num período: só início e fim, sem dizer de quem é.
create or replace function public.horarios_ocupados(p_de timestamptz, p_ate timestamptz)
returns table (inicio timestamptz, fim timestamptz)
language sql stable security definer set search_path = '' as $$
  select c.inicio, c.fim from public.consultas c
  where auth.uid() is not null
    and c.situacao in ('solicitada', 'agendada', 'confirmada')
    and c.fim > p_de and c.inicio < p_ate
    and p_ate - p_de <= interval '62 days'
  order by c.inicio
$$;

-- A paciente pede um horário. O banco confere a disponibilidade e o conflito (dois pedidos ao mesmo
-- tempo: o segundo é recusado pela regra de horário único da tabela).
create or replace function public.solicitar_consulta(p_inicio timestamptz, p_modalidade text default 'presencial', p_observacao text default null)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_ficha uuid := interno.minha_ficha();
  v_cfg jsonb := interno.config_agenda();
  v_dur int := coalesce((v_cfg ->> 'duracaoMin')::int, 60);
  v_local timestamp := p_inicio at time zone 'America/Sao_Paulo';
  v_id uuid;
begin
  if v_ficha is null then raise exception 'sua conta ainda nao esta ligada a uma ficha' using errcode = '42501'; end if;
  if p_modalidade not in ('presencial', 'online') or not (v_cfg -> 'modalidades') ? p_modalidade then raise exception 'modalidade indisponivel'; end if;
  if p_inicio < now() + make_interval(hours => coalesce((v_cfg ->> 'antecedenciaHoras')::int, 24)) then raise exception 'horario muito proximo'; end if;
  if p_inicio > now() + make_interval(days => coalesce((v_cfg ->> 'diasAFrente')::int, 30)) then raise exception 'horario muito distante'; end if;
  if not (v_cfg -> 'dias') @> to_jsonb(extract(dow from v_local)::int) then raise exception 'dia sem atendimento'; end if;
  if v_local::time < (v_cfg ->> 'inicio')::time or (v_local + make_interval(mins => v_dur))::time > (v_cfg ->> 'fim')::time then raise exception 'fora do horario de atendimento'; end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(v_cfg -> 'bloqueios', '[]')) b where b = to_char(v_local, 'YYYY-MM-DD')) then raise exception 'dia bloqueado'; end if;
  if exists (select 1 from public.consultas where paciente_id = v_ficha and situacao = 'solicitada' and inicio > now()) then raise exception 'voce ja tem um pedido aguardando'; end if;
  insert into public.consultas (paciente_id, inicio, fim, tipo, modalidade, situacao, observacoes)
  values (v_ficha, p_inicio, p_inicio + make_interval(mins => v_dur), 'retorno', p_modalidade, 'solicitada', left(p_observacao, 500))
  returning id into v_id;
  return v_id;
exception when exclusion_violation then
  raise exception 'horario acabou de ser ocupado';
end $$;

-- A paciente confirma presença ou cancela a própria consulta, dentro do prazo configurado.
create or replace function public.minha_consulta(p_id uuid, p_acao text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_c public.consultas;
  v_cfg jsonb := interno.config_agenda();
begin
  select * into v_c from public.consultas where id = p_id and paciente_id = interno.minha_ficha() for update;
  if v_c.id is null then raise exception 'consulta nao encontrada' using errcode = '42501'; end if;
  if p_acao = 'confirmar' then
    if v_c.situacao <> 'agendada' then raise exception 'so consultas agendadas podem ser confirmadas'; end if;
    update public.consultas set situacao = 'confirmada' where id = p_id;
  elsif p_acao = 'cancelar' then
    if v_c.situacao not in ('solicitada', 'agendada', 'confirmada') then raise exception 'esta consulta nao pode ser cancelada'; end if;
    if v_c.situacao <> 'solicitada' and v_c.inicio < now() + make_interval(hours => coalesce((v_cfg ->> 'cancelamentoHoras')::int, 24)) then
      raise exception 'prazo de cancelamento encerrado';
    end if;
    update public.consultas set situacao = 'cancelada' where id = p_id;
  else
    raise exception 'acao invalida';
  end if;
end $$;

-- ============================================================
-- Documentos e exames com arquivo (bucket "exames", pasta da ficha)
-- ============================================================
create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  nome text not null check (length(nome) <= 200),
  caminho text not null,
  tipo text not null default 'exame' check (tipo in ('exame', 'documento', 'orientacao')),
  enviado_por text not null default 'paciente' check (enviado_por in ('paciente', 'nutricionista')),
  data_exame date,
  revisado_em timestamptz,
  criado_em timestamptz not null default now()
);
alter table public.documentos enable row level security;
create policy documentos_nutri on public.documentos for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy documentos_ler_os_proprios on public.documentos for select to authenticated
  using (paciente_id = interno.minha_ficha());
create policy documentos_enviar on public.documentos for insert to authenticated
  with check (paciente_id = interno.minha_ficha() and enviado_por = 'paciente' and revisado_em is null and caminho like paciente_id::text || '/%');
grant select, insert, update, delete on public.documentos to authenticated;
create trigger registrar after insert or update or delete on public.documentos for each row execute function public.registrar();

-- ============================================================
-- Materiais e orientações publicados pela nutricionista
-- ============================================================
create table public.materiais (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) <= 200),
  tipo text not null default 'orientacao' check (tipo in ('orientacao', 'receita', 'guia', 'link')),
  texto text check (length(texto) <= 20000),
  link text,
  -- Sem paciente: vale para todas.
  paciente_id uuid references public.pacientes (id) on delete cascade,
  publicado boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
alter table public.materiais enable row level security;
create policy materiais_nutri on public.materiais for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy materiais_publicados on public.materiais for select to authenticated
  using (publicado and interno.minha_ficha() is not null and (paciente_id is null or paciente_id = interno.minha_ficha()));
grant select, insert, update, delete on public.materiais to authenticated;

-- ============================================================
-- Financeiro: lançamentos manuais (consultas, pacotes, parcelas)
-- ============================================================
create table public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references public.pacientes (id) on delete set null,
  descricao text not null check (length(descricao) <= 200),
  valor_centavos int not null check (valor_centavos >= 0),
  vencimento date not null,
  pago_em date,
  forma text check (forma in ('pix', 'dinheiro', 'cartao', 'transferencia', 'outro')),
  parcela text,
  observacoes text,
  criado_em timestamptz not null default now()
);
alter table public.lancamentos enable row level security;
create policy lancamentos_nutri on public.lancamentos for all to authenticated
  using (interno.sou_nutri()) with check (interno.sou_nutri());
create policy lancamentos_ler_os_proprios on public.lancamentos for select to authenticated
  using (paciente_id = interno.minha_ficha());
grant select, insert, update, delete on public.lancamentos to authenticated;
create trigger registrar after insert or update or delete on public.lancamentos for each row execute function public.registrar();

-- ============================================================
-- Histórico das dietas: cada mudança guarda a versão anterior
-- ============================================================
create table public.dietas_versoes (
  id bigint generated always as identity primary key,
  dieta_id uuid not null references public.dietas (id) on delete cascade,
  nome text not null,
  situacao text not null,
  dados jsonb not null,
  autor uuid,
  em timestamptz not null default now()
);
alter table public.dietas_versoes enable row level security;
create policy dietas_versoes_nutri on public.dietas_versoes for select to authenticated using (interno.sou_nutri());
grant select on public.dietas_versoes to authenticated;

create or replace function public.guardar_versao_dieta() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- O editor salva a cada mudança: guarda no máximo uma versão a cada 10 minutos, e sempre que muda a situação.
  if old.situacao is distinct from new.situacao
     or ((old.dados is distinct from new.dados or old.nome is distinct from new.nome)
         and not exists (select 1 from public.dietas_versoes where dieta_id = old.id and em > now() - interval '10 minutes')) then
    insert into public.dietas_versoes (dieta_id, nome, situacao, dados, autor) values (old.id, old.nome, old.situacao, old.dados, auth.uid());
  end if;
  return new;
end $$;
create trigger guardar_versao before update on public.dietas for each row execute function public.guardar_versao_dieta();
revoke all on function public.guardar_versao_dieta() from public, anon, authenticated;

-- ============================================================
-- Completar perfil: a paciente atualiza dados básicos da própria ficha
-- ============================================================
create or replace function public.completar_perfil(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_ficha uuid := interno.minha_ficha();
begin
  if v_ficha is null then raise exception 'sua conta ainda nao esta ligada a uma ficha' using errcode = '42501'; end if;
  update public.pacientes set
    nascimento = coalesce(nullif(p ->> 'nascimento', '')::date, nascimento),
    telefone = coalesce(nullif(left(p ->> 'telefone', 30), ''), telefone),
    dados = dados || jsonb_strip_nulls(jsonb_build_object('preferredName', nullif(left(p ->> 'nomePreferido', 60), ''))),
    atualizado_em = now()
  where id = v_ficha;
  if p ? 'aceitaNovidades' then
    update public.perfis set aceita_novidades = (p ->> 'aceitaNovidades')::boolean where id = auth.uid();
  end if;
end $$;

revoke all on function public.horarios_ocupados(timestamptz, timestamptz), public.solicitar_consulta(timestamptz, text, text),
  public.minha_consulta(uuid, text), public.completar_perfil(jsonb) from public, anon;
grant execute on function public.horarios_ocupados(timestamptz, timestamptz), public.solicitar_consulta(timestamptz, text, text),
  public.minha_consulta(uuid, text), public.completar_perfil(jsonb) to authenticated;
