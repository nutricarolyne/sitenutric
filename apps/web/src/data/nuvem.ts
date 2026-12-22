import { isUuid, newId } from '@nutri/nucleo/ids'
import { defaultAgenda } from '@nutri/nucleo/paciente'
import type { Account, AgendaSettings, Appointment, ChatMessage, AppointmentStatus, FinanceEntry, FoodItem, Material, MealLog, MealPlan, Patient, PatientDocument, PatientLog, SectionTemplate } from '@nutri/nucleo/types'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { format } from 'date-fns'
import { BASE } from '../lib/asset'
import { noApp, SITE_PUBLICO } from '../lib/nativo'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'
import { seedFoods } from './foods'
import { seedPlans, seedSectionTemplates } from './mock'
import { defaultSettings, definirManterConectado, sessaoDoSupabase, type State } from './storage'

// Ligação com o Supabase (banco, login e arquivos). Com VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
// preenchidos, o site usa o banco de verdade; sem eles, continua no modo de teste (dados no navegador).
// A chave publishable é pública: quem protege os dados são as regras do banco (RLS).

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const nuvem: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit', storage: sessaoDoSupabase } }) : null

/** true quando o site está ligado ao banco de verdade. */
export const conectado = nuvem !== null

/** Endereço completo de uma página do site, para os links dos e-mails. */
export const linkDoSite = (path: string) => `${noApp ? SITE_PUBLICO : `${window.location.origin}${BASE}`}${path.replace(/^\//, '')}`

const TERMOS_VERSAO = '2026-11'

// A nutricionista do site. No banco, é a conta com papel "nutricionista".
let nutriAtual = DEFAULT_NUTRITIONIST_ID
export const nutriId = () => nutriAtual

// ============================================================
// Conversão entre as linhas do banco e o formato que as telas usam
// ============================================================

type Row = Record<string, unknown>
const text = (value: unknown) => (typeof value === 'string' && value !== '' ? value : undefined)

/** Campos da ficha que só a nutricionista vê: vão para anotacoes_internas, nunca para a paciente. */
const internos = ['record', 'notes', 'answers'] as const

function patientFrom(row: Row, anotacao: Row | undefined): Patient {
  const dados = (row.dados ?? {}) as Row
  const interno = (anotacao?.dados ?? {}) as Row
  const { demo: _demo, ...resto } = dados
  return {
    measurements: [],
    exams: [],
    bowel: [],
    payments: [],
    ...(resto as Partial<Patient>),
    record: (interno.record as Record<string, string>) ?? {},
    notes: text(interno.notes),
    answers: interno.answers as Record<string, string> | undefined,
    id: row.id as string,
    ownerId: nutriAtual,
    name: row.nome as string,
    status: row.situacao as Patient['status'],
    origin: row.origem as Patient['origin'],
    birthDate: text(row.nascimento),
    cpf: text(row.cpf),
    phone: text(row.telefone),
    email: text(row.email),
  }
}

const isDate = (value: string | undefined) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null)

function patientRow(p: Patient) {
  const { id, ownerId: _o, name, status, origin, birthDate, cpf, phone, email, record: _r, notes: _n, answers: _a, ...dados } = p
  return { id, nome: name, situacao: status, origem: origin, nascimento: isDate(birthDate), cpf: cpf ?? null, telefone: phone ?? null, email: email ?? null, dados, atualizado_em: new Date().toISOString() }
}

function anotacaoRow(p: Patient) {
  const dados = Object.fromEntries(internos.map((campo) => [campo, p[campo]]).filter(([, value]) => value !== undefined))
  return { paciente_id: p.id, dados, atualizado_em: new Date().toISOString() }
}

const localTime = (iso: string) => format(new Date(iso), "yyyy-MM-dd'T'HH:mm")

function appointmentFrom(row: Row): Appointment {
  const inicio = row.inicio as string
  const situacao = row.situacao as string
  return {
    id: row.id as string,
    ownerId: nutriAtual,
    patientId: row.paciente_id as string,
    start: localTime(inicio),
    durationMin: Math.round((Date.parse(row.fim as string) - Date.parse(inicio)) / 60000),
    type: row.tipo as Appointment['type'],
    mode: row.modalidade as Appointment['mode'],
    status: situacao as AppointmentStatus,
    notes: text(row.observacoes),
  }
}

function appointmentRow(a: Appointment) {
  const inicio = new Date(a.start)
  return {
    id: a.id,
    paciente_id: a.patientId,
    inicio: inicio.toISOString(),
    fim: new Date(inicio.getTime() + a.durationMin * 60000).toISOString(),
    tipo: a.type,
    modalidade: a.mode,
    situacao: a.status,
    observacoes: a.notes ?? null,
  }
}

function planFrom(row: Row): MealPlan {
  const dados = (row.dados ?? {}) as { intro?: string; sections?: MealPlan['sections'] }
  return {
    id: row.id as string,
    ownerId: nutriAtual,
    patientId: text(row.paciente_id),
    name: row.nome as string,
    status: row.situacao as MealPlan['status'],
    updatedAt: row.atualizado_em as string,
    intro: dados.intro ?? '',
    sections: dados.sections ?? [],
  }
}

const planRow = (p: MealPlan) => ({ id: p.id, paciente_id: p.patientId ?? null, nome: p.name, situacao: p.status, dados: { intro: p.intro, sections: p.sections }, atualizado_em: p.updatedAt })

const templateFrom = (row: Row): SectionTemplate => ({ id: row.id as string, ownerId: nutriAtual, name: row.nome as string, section: row.dados as SectionTemplate['section'] })
const templateRow = (t: SectionTemplate) => ({ id: t.id, nome: t.name, dados: t.section })

const foodFrom = (row: Row): FoodItem => ({ id: row.id as string, ownerId: nutriAtual, category: row.categoria as string, label: row.rotulo as string })
const foodRow = (f: FoodItem) => ({ id: f.id, categoria: f.category, rotulo: f.label })

/** Caminho da foto no Storage, por id do registro (a foto na tela é um link temporário). */
const fotos = new Map<string, string>()

function mealLogFrom(row: Row, fotoUrl: string | undefined): MealLog {
  return {
    id: row.id as string,
    ownerId: nutriAtual,
    patientId: row.paciente_id as string,
    createdAt: row.criado_em as string,
    meal: row.refeicao as string,
    note: text(row.observacao),
    photo: fotoUrl,
    analysis: (row.analise_ia as MealLog['analysis']) ?? undefined,
    feedback: text(row.retorno_nutricionista),
  }
}

const documentFrom = (row: Row): PatientDocument => ({
  id: row.id as string,
  patientId: row.paciente_id as string,
  name: row.nome as string,
  path: row.caminho as string,
  kind: row.tipo as PatientDocument['kind'],
  sentBy: row.enviado_por as PatientDocument['sentBy'],
  examDate: text(row.data_exame),
  reviewedAt: text(row.revisado_em),
  createdAt: row.criado_em as string,
})
const documentRow = (d: PatientDocument) => ({
  id: d.id, paciente_id: d.patientId, nome: d.name, caminho: d.path, tipo: d.kind, enviado_por: d.sentBy,
  data_exame: d.examDate ?? null, revisado_em: d.reviewedAt ?? null, criado_em: d.createdAt,
})

const materialFrom = (row: Row): Material => ({
  id: row.id as string,
  title: row.titulo as string,
  kind: row.tipo as Material['kind'],
  text: text(row.texto),
  link: text(row.link),
  patientId: text(row.paciente_id),
  published: Boolean(row.publicado),
  updatedAt: row.atualizado_em as string,
})
const materialRow = (m: Material) => ({
  id: m.id, titulo: m.title, tipo: m.kind, texto: m.text ?? null, link: m.link ?? null,
  paciente_id: m.patientId ?? null, publicado: m.published, atualizado_em: m.updatedAt,
})

const entryFrom = (row: Row): FinanceEntry => ({
  id: row.id as string,
  patientId: text(row.paciente_id),
  description: row.descricao as string,
  amountCents: row.valor_centavos as number,
  dueDate: row.vencimento as string,
  paidAt: text(row.pago_em),
  method: (text(row.forma) as FinanceEntry['method']) ?? undefined,
  installment: text(row.parcela),
  notes: text(row.observacoes),
  createdAt: row.criado_em as string,
})
const entryRow = (e: FinanceEntry) => ({
  id: e.id, paciente_id: e.patientId ?? null, descricao: e.description, valor_centavos: e.amountCents, vencimento: e.dueDate,
  pago_em: e.paidAt ?? null, forma: e.method ?? null, parcela: e.installment ?? null, observacoes: e.notes ?? null, criado_em: e.createdAt,
})

/** Configuração da agenda: no banco em português, nas telas em inglês. */
function agendaFrom(valor: unknown): AgendaSettings {
  const v = (valor ?? {}) as Record<string, unknown>
  return {
    durationMin: Number(v.duracaoMin) || defaultAgenda.durationMin,
    days: Array.isArray(v.dias) ? (v.dias as number[]) : defaultAgenda.days,
    start: typeof v.inicio === 'string' ? v.inicio : defaultAgenda.start,
    end: typeof v.fim === 'string' ? v.fim : defaultAgenda.end,
    noticeHours: Number(v.antecedenciaHoras ?? defaultAgenda.noticeHours),
    cancelHours: Number(v.cancelamentoHoras ?? defaultAgenda.cancelHours),
    daysAhead: Number(v.diasAFrente) || defaultAgenda.daysAhead,
    modes: Array.isArray(v.modalidades) ? (v.modalidades as AgendaSettings['modes']) : defaultAgenda.modes,
    blocked: Array.isArray(v.bloqueios) ? (v.bloqueios as string[]) : [],
    openOnHolidays: v.abrirFeriados === true,
  }
}
const agendaRow = (a: AgendaSettings) => ({
  duracaoMin: a.durationMin, dias: a.days, inicio: a.start, fim: a.end, antecedenciaHoras: a.noticeHours,
  cancelamentoHoras: a.cancelHours, diasAFrente: a.daysAhead, modalidades: a.modes, bloqueios: a.blocked, abrirFeriados: a.openOnHolidays === true,
})

const logFrom = (row: Row): PatientLog => ({
  id: row.id as string,
  patientId: row.paciente_id as string,
  kind: row.tipo as PatientLog['kind'],
  date: row.dia as string,
  data: row.dados as PatientLog['data'],
  createdAt: row.criado_em as string,
})
export const mensagemDe = (row: Row): ChatMessage => ({
  id: row.id as string,
  patientId: row.paciente_id as string,
  author: row.autor as ChatMessage['author'],
  text: row.texto as string,
  createdAt: row.criada_em as string,
  readAt: (row.lida_em as string | null) ?? undefined,
})

const logRow = (l: PatientLog) => ({ id: l.id, paciente_id: l.patientId, tipo: l.kind, dia: l.date, dados: l.data, criado_em: l.createdAt })

function accountFrom(row: Row, patients: Row[]): Account {
  return {
    id: row.id as string,
    email: (row.email as string) ?? '',
    password: '',
    role: row.papel as Account['role'],
    status: row.situacao === 'bloqueado' ? 'bloqueado' : 'ativo',
    createdAt: row.criado_em as string,
    name: text(row.nome),
    shortName: text(row.nome_curto),
    phone: text(row.telefone),
    crn: text(row.crn),
    patientId: patients.find((p) => p.conta_id === row.id)?.id as string | undefined,
    termsAccepted: Boolean(row.aceite_termos_versao),
  }
}

// ============================================================
// Leitura
// ============================================================

async function all(table: string, order?: string) {
  const query = nuvem!.from(table).select('*')
  const { data, error } = await (order ? query.order(order) : query)
  if (error) throw error
  return (data ?? []) as Row[]
}

/** Carrega tudo o que esta conta pode ver. As regras do banco decidem o que vem. */
export async function carregar(): Promise<State> {
  const [perfis, pacientes, anotacoes, consultas, dietas, modelos, alimentos, diario, config, registros, documentos, materiais, lancamentos, mensagens] = await Promise.all([
    all('perfis'),
    all('pacientes', 'nome'),
    all('anotacoes_internas'),
    all('consultas', 'inicio'),
    all('dietas'),
    all('modelos_refeicao', 'criado_em'),
    all('alimentos'),
    all('diario', 'criado_em'),
    all('configuracoes'),
    all('registros', 'criado_em'),
    all('documentos', 'criado_em'),
    all('materiais', 'atualizado_em'),
    all('lancamentos', 'vencimento'),
    all('mensagens', 'criada_em'),
  ])

  nutriAtual = (perfis.find((p) => p.papel === 'nutricionista')?.id as string) ?? DEFAULT_NUTRITIONIST_ID

  // Fotos do diário: links que valem 1 hora. Ao voltar para a página depois disso, os dados são recarregados.
  fotos.clear()
  const caminhos = diario.map((row) => row.foto_caminho as string | null).filter((value): value is string => Boolean(value))
  const links = new Map<string, string>()
  if (caminhos.length > 0) {
    const { data } = await nuvem!.storage.from('diario').createSignedUrls(caminhos, 3600)
    for (const item of data ?? []) if (item.path && item.signedUrl) links.set(item.path, item.signedUrl)
  }
  for (const row of diario) if (row.foto_caminho) fotos.set(row.id as string, row.foto_caminho as string)

  const valor = (chave: string) => config.find((c) => c.chave === chave)?.valor
  const settings: State['settings'] = {
    patientSignUp: typeof valor('cadastro_pacientes') === 'boolean' ? (valor('cadastro_pacientes') as boolean) : defaultSettings.patientSignUp,
    mealAnalysis: typeof valor('analise_ia') === 'boolean' ? (valor('analise_ia') as boolean) : defaultSettings.mealAnalysis,
    agenda: agendaFrom(valor('agenda')),
  }
  aparenciaDoServidor(valor('aparencia'))

  return {
    accounts: perfis.map((row) => accountFrom(row, pacientes)),
    patients: pacientes.map((row) => patientFrom(row, anotacoes.find((a) => a.paciente_id === row.id))),
    appointments: consultas.map(appointmentFrom),
    plans: dietas.map(planFrom),
    sectionTemplates: modelos.map(templateFrom),
    foods: alimentos.map(foodFrom),
    mealLogs: diario.map((row) => mealLogFrom(row, links.get(row.foto_caminho as string))).reverse(),
    patientLogs: registros.map(logFrom),
    documents: documentos.map(documentFrom).reverse(),
    materials: materiais.map(materialFrom).reverse(),
    entries: lancamentos.map(entryFrom),
    messages: mensagens.map(mensagemDe),
    settings,
  }
}

/**
 * Primeiro acesso da nutricionista: copia para o banco o plano base, os modelos de refeição
 * e a lista de alimentos que vieram do material dela. Só roda se as três listas estiverem vazias.
 */
export async function prepararPrimeiroAcesso(state: State) {
  if (state.plans.some((p) => !p.patientId) || state.sectionTemplates.length > 0 || state.foods.length > 0) return false
  const planos = seedPlans().filter((p) => !p.patientId).map((p) => ({ ...p, id: newId('plano') }))
  const modelos = seedSectionTemplates().map((t) => ({ ...t, id: newId('t') }))
  const lista = seedFoods().map((f) => ({ ...f, id: newId('f') }))
  const erros = await Promise.all([
    nuvem!.from('dietas').insert(planos.map(planRow)),
    nuvem!.from('modelos_refeicao').insert(modelos.map(templateRow)),
    nuvem!.from('alimentos').insert(lista.map(foodRow)),
  ])
  const erro = erros.find((r) => r.error)?.error
  if (erro) throw erro
  return true
}

// ============================================================
// Gravação: compara o estado anterior com o novo e manda só o que mudou
// ============================================================

type Change<T> = { added: T[]; changed: T[]; removed: T[] }

function diff<T extends { id: string }>(before: T[], after: T[]): Change<T> {
  const old = new Map(before.map((item) => [item.id, item]))
  const now = new Set(after.map((item) => item.id))
  const added: T[] = []
  const changed: T[] = []
  for (const item of after) {
    const previous = old.get(item.id)
    if (!previous) added.push(item)
    else if (previous !== item && JSON.stringify(previous) !== JSON.stringify(item)) changed.push(item)
  }
  return { added, changed, removed: before.filter((item) => !now.has(item.id)) }
}

const ok = <T extends { error: unknown }>(result: T) => {
  if (result.error) throw result.error
  return result
}

async function apply<T extends { id: string }>(table: string, change: Change<T>, toRow: (item: T) => Row, idColumn = 'id') {
  // Registros antigos do modo de teste não têm id no formato do banco e não são enviados.
  const valid = (item: T) => isUuid(item.id)
  for (const item of change.removed.filter(valid)) ok(await nuvem!.from(table).delete().eq(idColumn, item.id))
  if (change.added.some(valid)) ok(await nuvem!.from(table).insert(change.added.filter(valid).map(toRow)))
  for (const item of change.changed.filter(valid)) ok(await nuvem!.from(table).update(toRow(item)).eq(idColumn, item.id))
}

/** Foto do diário em data URL → arquivo no Storage privado. Devolve o caminho. */
async function enviarFoto(log: MealLog) {
  if (!log.photo?.startsWith('data:')) return null
  const blob = await (await fetch(log.photo)).blob()
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg'
  const caminho = `${log.patientId}/${log.id}.${ext}`
  ok(await nuvem!.storage.from('diario').upload(caminho, blob, { contentType: blob.type, upsert: false }))
  fotos.set(log.id, caminho)
  return caminho
}

export async function gravar(before: State, after: State) {
  const patients = diff(before.patients, after.patients)
  await apply('pacientes', patients, patientRow)
  // As anotações internas acompanham a ficha (a paciente não grava nenhuma das duas).
  const internas = [...patients.added, ...patients.changed].filter((p) => {
    const old = before.patients.find((item) => item.id === p.id)
    return !old || internos.some((campo) => JSON.stringify(old[campo]) !== JSON.stringify(p[campo]))
  })
  if (internas.length > 0) ok(await nuvem!.from('anotacoes_internas').upsert(internas.map(anotacaoRow)))

  await apply('consultas', diff(before.appointments, after.appointments), appointmentRow)

  // Só uma dieta em uso por paciente: primeiro arquiva a antiga, depois ativa a nova.
  const plans = diff(before.plans, after.plans)
  const activeLast = (list: MealPlan[]) => [...list].sort((a, b) => Number(a.status === 'ativo') - Number(b.status === 'ativo'))
  await apply('dietas', { ...plans, changed: activeLast(plans.changed), added: activeLast(plans.added) }, planRow)

  await apply('modelos_refeicao', diff(before.sectionTemplates, after.sectionTemplates), templateRow)
  await apply('alimentos', diff(before.foods, after.foods), foodRow)

  const logs = diff(before.mealLogs, after.mealLogs)
  for (const log of logs.removed.filter((item) => isUuid(item.id))) {
    ok(await nuvem!.from('diario').delete().eq('id', log.id))
    const caminho = fotos.get(log.id)
    if (caminho) await nuvem!.storage.from('diario').remove([caminho])
  }
  for (const log of logs.added.filter((item) => isUuid(item.id))) {
    const caminho = await enviarFoto(log)
    ok(await nuvem!.from('diario').insert({ id: log.id, paciente_id: log.patientId, criado_em: log.createdAt, refeicao: log.meal, observacao: log.note ?? null, foto_caminho: caminho, analise_ia: log.analysis ?? null }))
  }
  for (const log of logs.changed.filter((item) => isUuid(item.id))) {
    ok(await nuvem!.from('diario').update({ refeicao: log.meal, observacao: log.note ?? null, analise_ia: log.analysis ?? null, retorno_nutricionista: log.feedback ?? null }).eq('id', log.id))
  }

  const docs = diff(before.documents, after.documents)
  // Documentos novos entram por enviarDocumento (com o arquivo); aqui só revisão e exclusão.
  await apply('documentos', { added: [], changed: docs.changed, removed: docs.removed }, documentRow)
  const caminhos = docs.removed.map((d) => d.path).filter((p) => !p.startsWith('data:'))
  if (caminhos.length) await nuvem!.storage.from('exames').remove(caminhos)
  await apply('materiais', diff(before.materials, after.materials), materialRow)
  await apply('lancamentos', diff(before.entries, after.entries), entryRow)
  if (JSON.stringify(before.settings.agenda) !== JSON.stringify(after.settings.agenda)) {
    ok(await nuvem!.from('configuracoes').upsert({ chave: 'agenda', valor: agendaRow(after.settings.agenda), atualizado_em: new Date().toISOString() }))
  }

  await apply('registros', diff(before.patientLogs, after.patientLogs), logRow)

  // Mensagens: novas entram; depois só muda a marca de lida (o texto não se edita).
  const msgs = diff(before.messages, after.messages)
  if (msgs.added.length) ok(await nuvem!.from('mensagens').insert(msgs.added.filter((m) => isUuid(m.id)).map((m) => ({ id: m.id, paciente_id: m.patientId, autor: m.author, texto: m.text, criada_em: m.createdAt }))))
  const lidas = msgs.changed.filter((m) => m.readAt && isUuid(m.id))
  if (lidas.length) ok(await nuvem!.from('mensagens').update({ lida_em: lidas[0].readAt }).in('id', lidas.map((m) => m.id)))
  for (const m of msgs.removed.filter((item) => isUuid(item.id))) ok(await nuvem!.from('mensagens').delete().eq('id', m.id))

  const settings: ['patientSignUp' | 'mealAnalysis', string][] = [
    ['patientSignUp', 'cadastro_pacientes'],
    ['mealAnalysis', 'analise_ia'],
  ]
  for (const [campo, chave] of settings) {
    if (before.settings[campo] !== after.settings[campo]) {
      ok(await nuvem!.from('configuracoes').upsert({ chave, valor: after.settings[campo], atualizado_em: new Date().toISOString() }))
    }
  }
}

/** Mensagem compreensível para os erros mais comuns do banco. */
export function mensagemDeErro(error: unknown) {
  const e = error as { code?: string; message?: string }
  if (e?.code === '23P01') return 'Esse horário já está ocupado por outra consulta.'
  if (e?.code === '23505') return 'Já existe um registro igual (por exemplo, outra dieta em uso para esta paciente).'
  if (e?.code === '42501') return 'Sua conta não tem permissão para essa mudança.'
  if (e?.message?.includes('Failed to fetch')) return 'Sem conexão com o servidor. Confira a internet e tente de novo.'
  return e?.message ?? 'Não foi possível salvar.'
}

// ============================================================
// Ações que vão direto ao servidor
// ============================================================

const loginErrors: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme o seu e-mail pelo link que enviamos antes de entrar.',
  user_banned: 'Esta conta está bloqueada.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
}

export async function entrar(email: string, password: string) {
  const { error } = await nuvem!.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (!error) return null
  if (error.name === 'AuthRetryableFetchError' || error.message.includes('fetch')) return 'Sem conexão com o servidor. Confira a internet e tente de novo.'
  return loginErrors[error.code ?? ''] ?? (error.message.includes('Invalid login') ? loginErrors.invalid_credentials : error.message)
}

export interface Cadastro {
  name: string
  cpf: string
  email: string
  password: string
  phone?: string
  /** false quando a paciente chega por convite: a ficha já existe. */
  criarFicha: boolean
  /** Para onde o link de confirmação do e-mail leva. */
  voltarPara: string
  /** Opção independente, desmarcada por padrão. */
  novidades?: boolean
}

/** Cria a conta. Devolve "confirmar" se o Supabase pediu confirmação do e-mail. */
export async function cadastrar(c: Cadastro): Promise<'entrou' | 'confirmar' | { erro: string; campo?: 'email' }> {
  const { data, error } = await nuvem!.auth.signUp({
    email: c.email.trim().toLowerCase(),
    password: c.password,
    options: {
      emailRedirectTo: linkDoSite(c.voltarPara),
      data: { nome: c.name.trim(), cpf: c.cpf || undefined, telefone: c.phone || undefined, criar_ficha: c.criarFicha, termos_versao: TERMOS_VERSAO, aceita_novidades: Boolean(c.novidades) },
    },
  })
  if (error) {
    if (error.code === 'user_already_exists') return { erro: 'Este e-mail já tem uma conta. Use “Entrar” na tela de login.', campo: 'email' }
    if (error.code === 'weak_password') return { erro: 'Escolha uma senha mais forte (pelo menos 8 caracteres, com letras e números).' }
    return { erro: error.message }
  }
  // E-mail já cadastrado: o Supabase devolve um usuário sem identidades, para não revelar quem tem conta.
  if (data.user && data.user.identities?.length === 0) return { erro: 'Este e-mail já tem uma conta. Use “Entrar” na tela de login.', campo: 'email' }
  return data.session ? 'entrou' : 'confirmar'
}

/** Nome da janela do Google e do canal que ela usa para avisar o site. */
const JANELA_LOGIN = 'login-social'
/** Marca, no endereço de volta, que o login aconteceu na janela flutuante. */
export const PARAMETRO_JANELA = 'janela'

/**
 * Abre o login do Google numa janela flutuante, com o site aberto atrás.
 * A sessão chega ao site sozinha (o Supabase sincroniza as abas) e a janela fecha.
 * Se o navegador bloquear a janela, o login abre na própria página e volta para /login.
 * E-mail já cadastrado: o Supabase liga o Google à conta que existe. E-mail novo: cria a conta (termos no primeiro acesso).
 */
export async function entrarComGoogle() {
  // Quem entra pelo Google fica conectado: a janela do Google e o site trocam a sessão pelo armazenamento do aparelho.
  definirManterConectado(true)
  if (noApp) return entrarComGoogleNoApp()
  const largura = 480
  const altura = 640
  const left = Math.round(window.screenX + (window.outerWidth - largura) / 2)
  const top = Math.round(window.screenY + (window.outerHeight - altura) / 2)
  // Aberta já no clique: depois de esperar o servidor, o navegador bloquearia a janela.
  const janela = window.open('', JANELA_LOGIN, `popup,width=${largura},height=${altura},left=${left},top=${top}`)
  const { data, error } = await nuvem!.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: linkDoSite(janela ? `login?${PARAMETRO_JANELA}=1` : 'login'), skipBrowserRedirect: Boolean(janela) },
  })
  if (error || !data.url) {
    janela?.close()
    return 'Não foi possível abrir o login. Confira a internet e tente de novo.'
  }
  if (janela) janela.location.href = data.url
  return null
}

/**
 * Endereço de volta do Google para o app Android. O Android abre o app por ele (intent-filter no AndroidManifest.xml).
 * Precisa estar em Supabase → Authentication → URL Configuration → Redirect URLs.
 */
export const RETORNO_DO_APP = 'br.com.nutricarol.app://login'

/**
 * No app, o Google não deixa entrar dentro do WebView: o login abre no navegador do celular (Custom Tab)
 * e volta para o app por RETORNO_DO_APP, onde ouvirRetornoDoApp abre a sessão.
 */
async function entrarComGoogleNoApp() {
  const { data, error } = await nuvem!.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: RETORNO_DO_APP, skipBrowserRedirect: true } })
  if (error || !data.url) return 'Não foi possível abrir o login. Confira a internet e tente de novo.'
  await Browser.open({ url: data.url })
  return null
}

/** No app: recebe a volta do Google, fecha o navegador e abre a sessão. Devolve a função que para de ouvir. */
export function ouvirRetornoDoApp(aoErrar: (erro: string) => void) {
  if (!noApp || !nuvem) return () => undefined
  const ouvinte = App.addListener('appUrlOpen', ({ url }) => {
    if (!url.startsWith(RETORNO_DO_APP)) return
    void Browser.close().catch(() => undefined)
    const endereco = new URL(url)
    const hash = new URLSearchParams(endereco.hash.replace(/^#/, ''))
    const erro = erroNaVolta(endereco.searchParams, hash)
    if (erro) return aoErrar(erro)
    const access_token = hash.get('access_token')
    const refresh_token = hash.get('refresh_token')
    if (!access_token || !refresh_token) return aoErrar('Não foi possível entrar. Tente de novo ou use o seu e-mail e senha.')
    void nuvem!.auth.setSession({ access_token, refresh_token }).then(({ error }) => error && aoErrar('Não foi possível entrar. Tente de novo ou use o seu e-mail e senha.'))
  })
  return () => void ouvinte.then((handle) => handle.remove())
}

/** O site ouve a janela do Google: ela avisa quando deu erro (o login em si chega pela sessão). */
export function ouvirJanelaDeLogin(aoErrar: (erro: string) => void) {
  if (typeof BroadcastChannel === 'undefined') return () => undefined
  const canal = new BroadcastChannel(JANELA_LOGIN)
  canal.onmessage = (event: MessageEvent<{ erro?: string | null }>) => {
    if (event.data?.erro) aoErrar(event.data.erro)
  }
  return () => canal.close()
}

/** true dentro da janela flutuante, depois da volta do Google. */
export const naJanelaDeLogin = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has(PARAMETRO_JANELA)

/** Erro que o Supabase devolve na volta do Google (na busca ou no # do endereço), ou null. */
export function erroDoLoginSocial(): string | null {
  return erroNaVolta(new URLSearchParams(window.location.search), new URLSearchParams(window.location.hash.replace(/^#/, '')))
}

/** Lê o erro da volta do Google, no site (endereço da página) ou no app (endereço RETORNO_DO_APP). */
function erroNaVolta(busca: URLSearchParams, hash: URLSearchParams): string | null {
  const codigo = busca.get('error') ?? hash.get('error')
  const descricao = busca.get('error_description') ?? hash.get('error_description') ?? ''
  if (!codigo && !descricao) return null
  if (codigo === 'access_denied') return 'O login foi cancelado.'
  if (/saving new user/i.test(descricao)) return 'Não foi possível criar a sua conta. Os cadastros pelo site estão fechados no momento: fale com a sua nutricionista para receber o seu acesso.'
  return 'Não foi possível entrar. Tente de novo ou use o seu e-mail e senha.'
}

/** Finaliza o cadastro de quem entrou pelo Google: dados da ficha e aceite dos termos. */
export const finalizarCadastro = (c: { name: string; cpf: string; phone: string; novidades: boolean }) =>
  rpc('finalizar_cadastro', { p_nome: c.name.trim(), p_cpf: c.cpf, p_telefone: c.phone.trim(), p_versao: TERMOS_VERSAO, p_novidades: c.novidades })

/** Manda o e-mail com o link para criar uma senha nova. Sempre parece dar certo, para não revelar quem tem conta. */
export async function enviarLinkDeSenha(email: string) {
  const { error } = await nuvem!.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: linkDoSite('nova-senha') })
  if (error?.code === 'over_email_send_rate_limit') return 'Muitos e-mails enviados em pouco tempo. Espere alguns minutos e tente de novo.'
  return null
}

export async function trocarSenha(password: string) {
  const { error } = await nuvem!.auth.updateUser({ password })
  if (!error) return null
  if (error.code === 'same_password') return 'A senha nova precisa ser diferente da anterior.'
  if (error.code === 'weak_password') return 'Escolha uma senha mais forte (pelo menos 8 caracteres, com letras e números).'
  return error.message
}

export async function rpc<T = unknown>(nome: string, args?: Row) {
  const { data, error } = await nuvem!.rpc(nome, args)
  if (error) throw error
  return data as T
}

export const situacaoDaConta = (id: string, situacao: 'ativo' | 'bloqueado') => rpc('definir_situacao_conta', { p_conta: id, p_situacao: situacao })
export const excluirConta = (id: string) => rpc('excluir_conta', { p_conta: id })
export const criarConvite = (pacienteId: string) => rpc<string>('criar_convite', { p_paciente: pacienteId, p_dias: 7 })
export const aceitarConvite = (codigo: string) => rpc<string>('aceitar_convite', { p_codigo: codigo })
export const resumoAdmin = () => rpc<{ pacientes: number; pre_cadastros: number; com_acesso: number }>('resumo_admin')

export async function atualizarPerfil(id: string, p: Pick<Account, 'name' | 'shortName' | 'crn' | 'phone'>) {
  ok(await nuvem!.from('perfis').update({ nome: p.name ?? null, nome_curto: p.shortName ?? null, crn: p.crn ?? null, telefone: p.phone ?? null }).eq('id', id))
}

export async function removerAcesso(pacienteId: string) {
  ok(await nuvem!.from('pacientes').update({ conta_id: null }).eq('id', pacienteId))
}

export async function enviarPreCadastro(p: Patient) {
  const { dados } = { dados: patientRow(p).dados }
  await rpc('enviar_pre_cadastro', {
    p_ficha: { nome: p.name, nascimento: isDate(p.birthDate), cpf: p.cpf, telefone: p.phone, email: p.email, dados, anotacoes: anotacaoRow(p).dados },
  })
}

// ============================================================
// Agenda da paciente, documentos, perfil e aparência
// ============================================================

/** Horários ocupados (só início e fim, sem dizer de quem). */
export async function horariosOcupados(de: Date, ate: Date) {
  const data = await rpc<{ inicio: string; fim: string }[]>('horarios_ocupados', { p_de: de.toISOString(), p_ate: ate.toISOString() })
  return (data ?? []).map((r) => ({ start: new Date(r.inicio), end: new Date(r.fim) }))
}

export const solicitarConsulta = (inicio: Date, modalidade: string, observacao?: string) =>
  rpc<string>('solicitar_consulta', { p_inicio: inicio.toISOString(), p_modalidade: modalidade, p_observacao: observacao ?? null })

export const minhaConsulta = (id: string, acao: 'confirmar' | 'cancelar') => rpc('minha_consulta', { p_id: id, p_acao: acao })

export const completarPerfil = (dados: { nascimento?: string; telefone?: string; nomePreferido?: string; aceitaNovidades?: boolean }) =>
  rpc('completar_perfil', { p: dados })

/** Envia o arquivo para a pasta da ficha (bucket privado "exames") e registra o documento. */
export async function enviarDocumento(doc: Omit<PatientDocument, 'path'>, file: File) {
  const ext = (file.name.split('.').pop() ?? 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '')
  const caminho = `${doc.patientId}/${doc.id}.${ext}`
  ok(await nuvem!.storage.from('exames').upload(caminho, file, { contentType: file.type, upsert: false }))
  const { error } = await nuvem!.from('documentos').insert(documentRow({ ...doc, path: caminho }))
  if (error) {
    await nuvem!.storage.from('exames').remove([caminho])
    throw error
  }
}

/** Link temporário (5 minutos) para abrir o arquivo. */
export async function linkDoDocumento(path: string) {
  const { data, error } = await nuvem!.storage.from('exames').createSignedUrl(path, 300)
  if (error) throw error
  return data.signedUrl
}

/** Versões anteriores de uma dieta (só a nutricionista lê). */
export async function versoesDaDieta(dietaId: string) {
  const { data, error } = await nuvem!.from('dietas_versoes').select('id, nome, situacao, dados, em').eq('dieta_id', dietaId).order('em', { ascending: false }).limit(50)
  if (error) throw error
  return (data ?? []).map((r) => ({ id: r.id as number, name: r.nome as string, status: r.situacao as MealPlan['status'], at: r.em as string, intro: (r.dados as { intro?: string })?.intro ?? '', sections: ((r.dados as { sections?: MealPlan['sections'] })?.sections ?? []) }))
}

// Aparência do site inteiro (paleta e tema padrão), guardada nas configurações.
type Aparencia = { paleta?: string; tema?: string }
let ouvinteAparencia: ((a: Aparencia) => void) | null = null
export const aoReceberAparencia = (fn: (a: Aparencia) => void) => (ouvinteAparencia = fn)
function aparenciaDoServidor(valor: unknown) {
  if (valor && typeof valor === 'object') ouvinteAparencia?.(valor as Aparencia)
}
export async function aparenciaPublica() {
  const { data } = await nuvem!.from('configuracoes').select('valor').eq('chave', 'aparencia').maybeSingle()
  aparenciaDoServidor(data?.valor)
}
export async function salvarAparencia(paleta: string, tema: string) {
  ok(await nuvem!.from('configuracoes').upsert({ chave: 'aparencia', valor: { paleta, tema }, atualizado_em: new Date().toISOString() }))
}

/** Mensagens novas chegam na hora (Realtime). Devolve a função que para de ouvir. */
export function ouvirMensagens(aoChegar: (mensagem: ChatMessage) => void, aoMudar: (mensagem: ChatMessage) => void) {
  const canal = nuvem!
    .channel('mensagens')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensagens' }, (payload) => aoChegar(mensagemDe(payload.new as Row)))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'mensagens' }, (payload) => aoMudar(mensagemDe(payload.new as Row)))
    .subscribe()
  return () => void nuvem!.removeChannel(canal)
}

// Dentro da janela flutuante do Google: quando a sessão chega (ou o login falha), avisa o site e fecha.
if (nuvem && naJanelaDeLogin()) {
  const fechar = (erro: string | null) => {
    if (typeof BroadcastChannel !== 'undefined') {
      const canal = new BroadcastChannel(JANELA_LOGIN)
      canal.postMessage({ erro })
      canal.close()
    }
    // Um instante para a sessão chegar à página do site antes de a janela sumir.
    setTimeout(() => window.close(), 400)
  }
  const erro = erroDoLoginSocial()
  if (erro) fechar(erro)
  else nuvem.auth.onAuthStateChange((_evento, sessao) => sessao && fechar(null))
}
