import { formatCpf } from '@nutri/nucleo/cpf'
import { newId } from '@nutri/nucleo/ids'
import { patientFromQpc } from '@nutri/nucleo/qpc'
import type { Account, AccountStatus, Appointment, AppointmentStatus, MealLog, MealPlan, Patient, PlanSection, SiteSettings } from '@nutri/nucleo/types'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { toast } from 'sonner'
import { DEFAULT_NUTRITIONIST_ID, generatePassword } from './accounts'
import { BASE_PLAN_ID } from './mock'
import { blankSections, cloneSection, planIntro } from './planBase'
import { loadState, onOtherTabChange, parseState, saveState, seedState, STATE_KEY, type State } from './storage'

// Os dados ficam apenas neste navegador até existir o servidor. Não usar com dados reais de pacientes.
// As telas usam só useAppData(). Dentro do painel, NutritionistData entrega apenas os registros
// da nutricionista que entrou, e tudo o que ela cria já sai com o nome dela como dona.

export type NewPatient = Omit<Patient, 'id' | 'ownerId' | 'record' | 'measurements' | 'exams' | 'bowel' | 'payments'>
export type AppointmentInput = Omit<Appointment, 'id' | 'ownerId' | 'status'>
export type NewMealLog = Omit<MealLog, 'id' | 'ownerId' | 'createdAt'>
export type PlanSource = { kind: 'modelo' | 'plano'; planId: string } | { kind: 'branco' }
/** O que a nutricionista pode mudar no próprio perfil. */
export type ProfileUpdate = Pick<Account, 'name' | 'shortName' | 'crn' | 'phone'>

interface AppData extends State {
  /** Cria ou troca o acesso da paciente e devolve a senha gerada. */
  grantPatientAccess: (patientId: string, email: string) => string
  revokePatientAccess: (patientId: string) => void
  /** Conta criada pela própria pessoa. Diz por que não criou: dado em uso ou cadastro fechado. */
  createAccount: (input: NewAccount) => { account: Account } | { error: 'email' | 'cpf' | 'fechado' }
  setAccountStatus: (id: string, status: AccountStatus) => void
  updateProfile: (id: string, update: ProfileUpdate) => void
  /** Apaga só o acesso; a ficha da paciente continua. */
  deleteAccount: (id: string) => void
  updateSettings: (update: Partial<SiteSettings>) => void
  addFood: (category: string, label: string) => void
  removeFood: (id: string) => void
  addPatient: (input: NewPatient) => Patient
  updatePatient: (id: string, update: Partial<Patient> | ((patient: Patient) => Patient)) => void
  setRecordField: (id: string, key: string, value: string) => void
  submitPreRegistration: (answers: Record<string, string>) => void
  addAppointment: (input: AppointmentInput) => void
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void
  createPlan: (patientId: string | undefined, source: PlanSource, name?: string) => MealPlan
  updatePlan: (id: string, update: (plan: MealPlan) => MealPlan) => void
  activatePlan: (id: string) => void
  deletePlan: (id: string) => void
  saveSectionTemplate: (name: string, section: PlanSection) => void
  deleteSectionTemplate: (id: string) => void
  /** Registro do diário da paciente; fica com a nutricionista dela. */
  addMealLog: (input: NewMealLog) => void
  deleteMealLog: (id: string) => void
  resetDemo: () => void
}

/** Conta criada pelo site: sempre de paciente, porque o site tem uma nutricionista só. */
export interface NewAccount {
  name: string
  /** Só números. */
  cpf: string
  email: string
  password: string
}

type Store = { state: State; setState: Dispatch<SetStateAction<State>> }

const StoreContext = createContext<Store | null>(null)
const AppDataContext = createContext<AppData | null>(null)

const statusMessages: Record<AppointmentStatus, string> = {
  agendada: 'Consulta reaberta',
  confirmada: 'Consulta confirmada',
  concluida: 'Consulta concluída',
  cancelada: 'Consulta cancelada',
}

const accountStatusMessages: Record<AccountStatus, string> = {
  ativo: 'Conta liberada',
  pendente: 'Conta voltou para aprovação',
  recusado: 'Cadastro recusado',
  bloqueado: 'Conta bloqueada',
}

/**
 * Monta as ações sobre os dados. Com scopeOwnerId (painel da nutricionista), o que for criado é dela;
 * sem ele (páginas públicas e admin), fica com a Carolyne, a nutricionista do site.
 */
function buildAppData(state: State, setState: Store['setState'], scopeOwnerId?: string): AppData {
  const ownerId = scopeOwnerId ?? DEFAULT_NUTRITIONIST_ID

  const updatePatient: AppData['updatePatient'] = (id, update) =>
    setState((current) => ({
      ...current,
      patients: current.patients.map((p) => {
        if (p.id !== id) return p
        return typeof update === 'function' ? update(p) : { ...p, ...update }
      }),
    }))

  return {
    ...state,
    addPatient(input) {
      const patient: Patient = { ...input, id: newId('p'), ownerId, record: {}, measurements: [], exams: [], bowel: [], payments: [] }
      setState((current) => ({ ...current, patients: [...current.patients, patient] }))
      return patient
    },
    updatePatient,
    setRecordField(id, key, fieldValue) {
      updatePatient(id, (p) => ({ ...p, record: { ...p.record, [key]: fieldValue } }))
    },
    submitPreRegistration(answers) {
      const patient = patientFromQpc(answers, ownerId)
      setState((current) => ({ ...current, patients: [...current.patients, patient] }))
    },
    addAppointment(input) {
      setState((current) => ({
        ...current,
        appointments: [...current.appointments, { ...input, id: newId('a'), ownerId, status: 'agendada' }],
      }))
      toast.success('Consulta agendada')
    },
    setAppointmentStatus(id, status) {
      setState((current) => ({
        ...current,
        appointments: current.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
      }))
      toast.success(statusMessages[status])
    },
    createPlan(patientId, source, name) {
      const origin = source.kind === 'branco' ? undefined : state.plans.find((p) => p.id === source.planId)
      const plan: MealPlan = {
        id: newId('plano'),
        ownerId,
        patientId,
        name: name ?? 'Plano alimentar',
        intro: origin?.intro ?? planIntro,
        status: 'rascunho',
        updatedAt: new Date().toISOString(),
        sections: origin ? origin.sections.map(cloneSection) : blankSections(),
      }
      setState((current) => ({ ...current, plans: [...current.plans, plan] }))
      return plan
    },
    updatePlan(id, update) {
      setState((current) => ({
        ...current,
        plans: current.plans.map((p) => (p.id === id ? { ...update(p), updatedAt: new Date().toISOString() } : p)),
      }))
    },
    activatePlan(id) {
      setState((current) => {
        const target = current.plans.find((p) => p.id === id)
        return {
          ...current,
          plans: current.plans.map((p) => {
            if (p.id === id) return { ...p, status: 'ativo' }
            return p.patientId === target?.patientId && p.status === 'ativo' ? { ...p, status: 'arquivado' } : p
          }),
        }
      })
      toast.success('Dieta ativada')
    },
    deletePlan(id) {
      if (id === BASE_PLAN_ID) return
      setState((current) => ({ ...current, plans: current.plans.filter((p) => p.id !== id) }))
      toast.success('Dieta excluída')
    },
    saveSectionTemplate(name, section) {
      setState((current) => ({
        ...current,
        sectionTemplates: [...current.sectionTemplates, { id: newId('t'), ownerId, name, section: cloneSection(section) }],
      }))
      toast.success('Salvo nos modelos')
    },
    deleteSectionTemplate(id) {
      setState((current) => ({ ...current, sectionTemplates: current.sectionTemplates.filter((t) => t.id !== id) }))
      toast.success('Modelo excluído')
    },
    grantPatientAccess(patientId, email) {
      const password = generatePassword()
      setState((current) => {
        const others = current.accounts.filter((account) => account.patientId !== patientId)
        const existing = current.accounts.find((account) => account.patientId === patientId)
        const account: Account = { id: existing?.id ?? newId('conta'), email: email.trim().toLowerCase(), password, role: 'paciente', patientId }
        return { ...current, accounts: [...others, account] }
      })
      return password
    },
    createAccount({ name, cpf, email, password }) {
      if (!state.settings.patientSignUp) return { error: 'fechado' }
      const normalized = email.trim().toLowerCase()
      if (state.accounts.some((account) => account.email === normalized)) return { error: 'email' }
      if (state.accounts.some((account) => account.cpf === cpf)) return { error: 'cpf' }
      // A paciente entra como pré-cadastro da Carolyne, que completa a ficha depois.
      const patient: Patient = { id: newId('p'), ownerId, name: name.trim(), cpf: formatCpf(cpf), email: normalized, status: 'pre-cadastro', origin: 'link', record: {}, measurements: [], exams: [], bowel: [], payments: [] }
      const account: Account = { id: newId('conta'), email: normalized, password, role: 'paciente', cpf, createdAt: new Date().toISOString(), status: 'ativo', patientId: patient.id }
      setState((current) => ({ ...current, patients: [...current.patients, patient], accounts: [...current.accounts, account] }))
      toast.success('Conta criada')
      return { account }
    },
    setAccountStatus(id, status) {
      setState((current) => ({ ...current, accounts: current.accounts.map((account) => (account.id === id ? { ...account, status } : account)) }))
      toast.success(accountStatusMessages[status])
    },
    updateProfile(id, update) {
      setState((current) => ({ ...current, accounts: current.accounts.map((account) => (account.id === id ? { ...account, ...update } : account)) }))
      toast.success('Perfil salvo')
    },
    deleteAccount(id) {
      setState((current) => ({ ...current, accounts: current.accounts.filter((account) => account.id !== id) }))
      toast.success('Conta excluída')
    },
    updateSettings(update) {
      setState((current) => ({ ...current, settings: { ...current.settings, ...update } }))
      toast.success('Configuração salva')
    },
    revokePatientAccess(patientId) {
      setState((current) => ({ ...current, accounts: current.accounts.filter((account) => account.patientId !== patientId) }))
      toast.success('Acesso removido')
    },
    addFood(category, label) {
      setState((current) => ({ ...current, foods: [...current.foods, { id: newId('f'), ownerId, category, label }] }))
      toast.success('Alimento adicionado à lista')
    },
    removeFood(id) {
      setState((current) => ({ ...current, foods: current.foods.filter((food) => food.id !== id) }))
      toast.success('Alimento removido da lista')
    },
    addMealLog(input) {
      const owner = state.patients.find((patient) => patient.id === input.patientId)?.ownerId ?? ownerId
      const log: MealLog = { ...input, id: newId('diario'), ownerId: owner, createdAt: new Date().toISOString() }
      setState((current) => ({ ...current, mealLogs: [log, ...current.mealLogs] }))
      toast.success('Registro salvo no diário')
    },
    deleteMealLog(id) {
      setState((current) => ({ ...current, mealLogs: current.mealLogs.filter((log) => log.id !== id) }))
      toast.success('Registro excluído')
    },
    resetDemo() {
      setState(seedState())
      toast.success('Dados de exemplo restaurados')
    },
  }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadState)

  // Fotos ocupam espaço: se o navegador encher, avisa uma vez em vez de perder dados calado.
  const warnedFull = useRef(false)
  useEffect(() => {
    const saved = saveState(state)
    if (!saved && !warnedFull.current) toast.error('O navegador ficou sem espaço e a última mudança não foi guardada. Exclua registros antigos do diário.')
    warnedFull.current = !saved
  }, [state])

  // Um pré-cadastro enviado em outra aba aparece no painel sem recarregar.
  useEffect(
    () =>
      onOtherTabChange(STATE_KEY, (value) => {
        const next = parseState(value)
        if (next) setState(next)
      }),
    [],
  )

  const store = useMemo(() => ({ state, setState }), [state])
  const value = useMemo(() => buildAppData(state, setState), [state])

  return (
    <StoreContext.Provider value={store}>
      <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
    </StoreContext.Provider>
  )
}

/** Dentro do painel: só os registros da nutricionista dona; contas e configurações continuam completas. */
export function NutritionistData({ ownerId, children }: { ownerId: string; children: ReactNode }) {
  const store = useContext(StoreContext)
  if (!store) throw new Error('NutritionistData precisa estar dentro de AppDataProvider')
  const { state, setState } = store

  const value = useMemo(() => {
    const mine = <T extends { ownerId: string }>(items: T[]) => items.filter((item) => item.ownerId === ownerId)
    const scoped: State = {
      ...state,
      patients: mine(state.patients),
      appointments: mine(state.appointments),
      plans: mine(state.plans),
      sectionTemplates: mine(state.sectionTemplates),
      foods: mine(state.foods),
      mealLogs: mine(state.mealLogs),
    }
    return buildAppData(scoped, setState, ownerId)
  }, [state, setState, ownerId])

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData precisa estar dentro de AppDataProvider')
  return context
}
