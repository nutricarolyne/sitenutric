import { defaultAgenda } from '@nutri/nucleo/paciente'
import type { Account, AgendaSettings, Appointment, FinanceEntry, FoodItem, Material, MealLog, MealPlan, Patient, PatientDocument, PatientLog, SectionTemplate, SiteSettings, ChatMessage } from '@nutri/nucleo/types'
import { DEFAULT_NUTRITIONIST_ID, seedAccounts } from './accounts'
import { seedFoods } from './foods'
import { seedAppointments, seedEntries, seedMaterials, seedMealLogs, seedPatientLogs, seedPatients, seedPlans, seedSectionTemplates } from './mock'

// Camada única de leitura e gravação no navegador. Tudo o que o site guarda passa por aqui:
// os dados do painel, a sessão, o tema e a aparência. O que vem do armazenamento é conferido
// antes de chegar às telas; item estragado é descartado e o resto continua funcionando.
// Quando existir o servidor, é este arquivo que troca o navegador pela API.

export const STATE_KEY = 'painel-carolyne-v1'
const CORRUPTED_KEY = `${STATE_KEY}-corrompido`

export interface State {
  patients: Patient[]
  appointments: Appointment[]
  plans: MealPlan[]
  sectionTemplates: SectionTemplate[]
  foods: FoodItem[]
  accounts: Account[]
  /** Diário alimentar das pacientes, com foto pequena e a análise da IA. */
  mealLogs: MealLog[]
  /** O que a paciente registra no app: água, refeições feitas, lista de compras, ciclo, gestação e intestino. */
  patientLogs: PatientLog[]
  /** Exames e documentos com arquivo. */
  documents: PatientDocument[]
  /** Orientações, receitas e guias publicados pela nutricionista. */
  materials: Material[]
  /** Financeiro: lançamentos manuais. */
  entries: FinanceEntry[]
  /** Chat entre a paciente e a nutricionista. */
  messages: ChatMessage[]
  settings: SiteSettings & { agenda: AgendaSettings }
}

export const defaultSettings: SiteSettings & { agenda: AgendaSettings } = {
  patientSignUp: true,
  mealAnalysis: true,
  agenda: defaultAgenda,
}

export function readItem(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Devolve false se o navegador não guardou (sem armazenamento ou sem espaço). */
export function writeItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    // Sem armazenamento, o valor vale até recarregar a página.
    return false
  }
}

export function removeItem(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Sem armazenamento não há o que apagar.
  }
}

// ============================================================
// "Manter conectado" (tela de login)
// Marcado (padrão): a sessão fica guardada no aparelho até a pessoa sair.
// Desmarcado: a sessão fica só na memória desta aba ou desta abertura do app e termina ao fechá-la.
// ============================================================

const MANTER_KEY = 'painel-carolyne-manter-conectado'

function guardaDaAba() {
  try {
    return sessionStorage
  } catch {
    return null
  }
}

/** Lê primeiro a sessão da aba (login sem "manter conectado") e depois a do aparelho. */
export function readSessionItem(key: string) {
  try {
    return guardaDaAba()?.getItem(key) ?? readItem(key)
  } catch {
    return readItem(key)
  }
}

export const manterConectado = () => readItem(MANTER_KEY) !== 'nao'

export function definirManterConectado(manter: boolean) {
  if (manter) removeItem(MANTER_KEY)
  else writeItem(MANTER_KEY, 'nao')
}

/** Grava a sessão no aparelho ou só na aba, conforme o "manter conectado", e apaga a cópia do outro lugar. */
export function writeSessionItem(key: string, value: string) {
  try {
    if (manterConectado()) {
      guardaDaAba()?.removeItem(key)
      writeItem(key, value)
    } else {
      guardaDaAba()?.setItem(key, value)
      removeItem(key)
    }
  } catch {
    writeItem(key, value)
  }
}

export function removeSessionItem(key: string) {
  removeItem(key)
  try {
    guardaDaAba()?.removeItem(key)
  } catch {
    // Sem armazenamento da aba não há o que apagar.
  }
}

/** Onde o Supabase guarda a sessão (opção `auth.storage` do cliente). */
export const sessaoDoSupabase = { getItem: readSessionItem, setItem: writeSessionItem, removeItem: removeSessionItem }

/** Avisa quando outra aba muda a mesma chave. Devolve a função que para de ouvir. */
export function onOtherTabChange(key: string, listener: (value: string | null) => void) {
  const handle = (event: StorageEvent) => event.key === key && listener(event.newValue)
  window.addEventListener('storage', handle)
  return () => window.removeEventListener('storage', handle)
}

type Item = Record<string, unknown>

const isItem = (value: unknown): value is Item => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string'

/** Fica só com os itens que passam na conferência; o que não for lista vira a lista padrão. */
function listOf<T>(value: unknown, fallback: () => T[], valid: (item: Item) => boolean, fix: (item: Item) => T = (item) => item as T) {
  const saved = Array.isArray(value)
  const source: unknown[] = saved ? value : fallback()
  const items = source.filter((item): item is Item => isItem(item) && valid(item)).map(fix)
  return { items, dropped: saved ? source.length - items.length : 0 }
}

/** Registros de antes das várias nutricionistas eram todos da Carolyne. */
const withOwner = (item: Item) => ({ ...item, ownerId: isText(item.ownerId) ? item.ownerId : DEFAULT_NUTRITIONIST_ID })

const roles = ['admin', 'nutricionista', 'paciente']

/** Contas de exemplo ganham campos novos do perfil, e a de admin aparece se faltar. */
function withSeedAccounts(accounts: Account[]) {
  const seeds = seedAccounts()
  const updated = accounts.map((account) => {
    const seed = seeds.find((item) => item.id === account.id)
    if (!seed) return account
    const missing = Object.fromEntries(Object.entries(seed).filter(([key]) => account[key as keyof Account] === undefined))
    return { ...account, ...missing }
  })
  const missingAdmins = seeds.filter((seed) => seed.role === 'admin' && !accounts.some((account) => account.id === seed.id))
  return [...missingAdmins, ...updated]
}

/** Confere tudo o que foi lido e completa o que versões antigas não tinham. */
export function normalizeState(raw: unknown): { state: State; dropped: number } {
  const data = isItem(raw) ? raw : {}
  const patients = listOf<Patient>(data.patients, seedPatients, (p) => isText(p.id) && isText(p.name), (p) =>
    ({
      ...withOwner(p),
      record: isItem(p.record) ? p.record : {},
      measurements: Array.isArray(p.measurements) ? p.measurements : [],
      exams: Array.isArray(p.exams) ? p.exams : [],
      bowel: Array.isArray(p.bowel) ? p.bowel : [],
      payments: Array.isArray(p.payments) ? p.payments : [],
    }) as unknown as Patient,
  )
  const appointments = listOf<Appointment>(data.appointments, seedAppointments, (a) => isText(a.id) && isText(a.patientId) && isText(a.start), (a) => withOwner(a) as unknown as Appointment)
  const plans = listOf<MealPlan>(data.plans, seedPlans, (p) => isText(p.id) && Array.isArray(p.sections), (p) => withOwner(p) as unknown as MealPlan)
  const sectionTemplates = listOf<SectionTemplate>(data.sectionTemplates, seedSectionTemplates, (t) => isText(t.id) && isText(t.name) && isItem(t.section), (t) => withOwner(t) as unknown as SectionTemplate)
  const foods = listOf<FoodItem>(data.foods, seedFoods, (f) => isText(f.id) && isText(f.label), (f) => withOwner(f) as unknown as FoodItem)
  const mealLogs = listOf<MealLog>(data.mealLogs, seedMealLogs, (m) => isText(m.id) && isText(m.patientId) && isText(m.createdAt) && isText(m.meal), (m) => withOwner(m) as unknown as MealLog)
  const logKinds = ['agua', 'refeicao', 'compras', 'ciclo', 'gestacao', 'intestino']
  const patientLogs = listOf<PatientLog>(data.patientLogs, seedPatientLogs, (l) => isText(l.id) && isText(l.patientId) && isText(l.date) && isText(l.createdAt) && logKinds.includes(l.kind as string) && isItem(l.data))
  const documents = listOf<PatientDocument>(data.documents, () => [], (d) => isText(d.id) && isText(d.patientId) && isText(d.name) && isText(d.path))
  const materials = listOf<Material>(data.materials, seedMaterials, (m) => isText(m.id) && isText(m.title))
  const entries = listOf<FinanceEntry>(data.entries, seedEntries, (e) => isText(e.id) && isText(e.description) && typeof e.amountCents === 'number' && isText(e.dueDate))
  const messages = listOf<ChatMessage>(data.messages, () => [], (m) => isText(m.id) && isText(m.patientId) && isText(m.text) && isText(m.createdAt) && (m.author === 'paciente' || m.author === 'nutricionista'))
  const accounts = listOf<Account>(data.accounts, seedAccounts, (a) => isText(a.id) && isText(a.email) && isText(a.password) && roles.includes(a.role as string))

  const saved = isItem(data.settings) ? data.settings : {}
  const settings: State['settings'] = {
    patientSignUp: typeof saved.patientSignUp === 'boolean' ? saved.patientSignUp : defaultSettings.patientSignUp,
    mealAnalysis: typeof saved.mealAnalysis === 'boolean' ? saved.mealAnalysis : defaultSettings.mealAnalysis,
    agenda: isItem(saved.agenda) ? { ...defaultAgenda, ...(saved.agenda as Partial<AgendaSettings>) } : defaultAgenda,
  }

  const parts = [patients, appointments, plans, sectionTemplates, foods, accounts, mealLogs, patientLogs, documents, materials, entries, messages]
  return {
    state: {
      patients: patients.items,
      appointments: appointments.items,
      plans: plans.items,
      sectionTemplates: sectionTemplates.items,
      foods: foods.items,
      accounts: withSeedAccounts(accounts.items),
      mealLogs: mealLogs.items,
      patientLogs: patientLogs.items,
      documents: documents.items,
      materials: materials.items,
      entries: entries.items,
      messages: messages.items,
      settings,
    },
    dropped: parts.reduce((total, part) => total + part.dropped, 0),
  }
}

export const seedState = (): State => normalizeState({}).state

/** Lê os dados do painel. Se o texto salvo estiver estragado, guarda uma cópia dele e volta aos dados de exemplo. */
export function loadState(): State {
  const saved = readItem(STATE_KEY)
  if (!saved) return seedState()
  try {
    const { state, dropped } = normalizeState(JSON.parse(saved))
    if (dropped) console.warn(`[dados] ${dropped} registro(s) com formato inválido foram ignorados.`)
    return state
  } catch {
    writeItem(CORRUPTED_KEY, saved)
    console.warn(`[dados] Os dados salvos estavam corrompidos. Uma cópia ficou em "${CORRUPTED_KEY}".`)
    return seedState()
  }
}

/** Devolve false se não coube no navegador; quem chama avisa a pessoa. */
export function saveState(state: State) {
  return writeItem(STATE_KEY, JSON.stringify(state))
}

/** Lê o que outra aba gravou, com a mesma conferência. Devolve null se não der para ler. */
export function parseState(value: string | null) {
  if (!value) return null
  try {
    return normalizeState(JSON.parse(value)).state
  } catch {
    return null
  }
}
