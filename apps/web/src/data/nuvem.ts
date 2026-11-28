import { isUuid, newId } from '@nutri/nucleo/ids'
import type { Account, Appointment, AppointmentStatus, FoodItem, MealLog, MealPlan, Patient, PatientLog, SectionTemplate, SiteSettings } from '@nutri/nucleo/types'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { format } from 'date-fns'
import { BASE } from '../lib/asset'
import { noApp, SITE_PUBLICO } from '../lib/nativo'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'
import { seedFoods } from './foods'
import { seedPlans, seedSectionTemplates } from './mock'
import { defaultSettings, type State } from './storage'

// Ligação com o Supabase (banco, login e arquivos). Com VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
// preenchidos, o site usa o banco de verdade; sem eles, continua no modo de teste (dados no navegador).
// A chave publishable é pública: quem protege os dados são as regras do banco (RLS).

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const nuvem: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } }) : null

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
    // "Solicitada" (pedido da paciente) aparece como agendada até existir a tela de pedidos.
    status: (situacao === 'solicitada' ? 'agendada' : situacao) as AppointmentStatus,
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
  }
}

const logFrom = (row: Row): PatientLog => ({
  id: row.id as string,
  patientId: row.paciente_id as string,
  kind: row.tipo as PatientLog['kind'],
  date: row.dia as string,
  data: row.dados as PatientLog['data'],
  createdAt: row.criado_em as string,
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
  const [perfis, pacientes, anotacoes, consultas, dietas, modelos, alimentos, diario, config, registros] = await Promise.all([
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
  const settings: SiteSettings = {
    patientSignUp: typeof valor('cadastro_pacientes') === 'boolean' ? (valor('cadastro_pacientes') as boolean) : defaultSettings.patientSignUp,
    mealAnalysis: typeof valor('analise_ia') === 'boolean' ? (valor('analise_ia') as boolean) : defaultSettings.mealAnalysis,
  }

  return {
    accounts: perfis.map((row) => accountFrom(row, pacientes)),
    patients: pacientes.map((row) => patientFrom(row, anotacoes.find((a) => a.paciente_id === row.id))),
    appointments: consultas.map(appointmentFrom),
    plans: dietas.map(planFrom),
    sectionTemplates: modelos.map(templateFrom),
    foods: alimentos.map(foodFrom),
    mealLogs: diario.map((row) => mealLogFrom(row, links.get(row.foto_caminho as string))).reverse(),
    patientLogs: registros.map(logFrom),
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
    ok(await nuvem!.from('diario').update({ refeicao: log.meal, observacao: log.note ?? null, analise_ia: log.analysis ?? null }).eq('id', log.id))
  }

  await apply('registros', diff(before.patientLogs, after.patientLogs), logRow)

  const settings: [keyof SiteSettings, string][] = [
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
}

/** Cria a conta. Devolve "confirmar" se o Supabase pediu confirmação do e-mail. */
export async function cadastrar(c: Cadastro): Promise<'entrou' | 'confirmar' | { erro: string; campo?: 'email' }> {
  const { data, error } = await nuvem!.auth.signUp({
    email: c.email.trim().toLowerCase(),
    password: c.password,
    options: {
      emailRedirectTo: linkDoSite(c.voltarPara),
      data: { nome: c.name.trim(), cpf: c.cpf || undefined, telefone: c.phone || undefined, criar_ficha: c.criarFicha, termos_versao: TERMOS_VERSAO },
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
