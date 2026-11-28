import { formatCpf } from '@nutri/nucleo/cpf'
import { newId } from '@nutri/nucleo/ids'
import { patientFromQpc } from '@nutri/nucleo/qpc'
import type { Account, AccountStatus, AgendaSettings, Appointment, AppointmentStatus, FinanceEntry, Material, MealLog, MealPlan, Patient, PatientDocument, PatientLog, PatientLogData, PatientLogKind, PlanSection, SiteSettings, ChatMessage } from '@nutri/nucleo/types'
import { findConflict } from '@nutri/nucleo/selectors'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { toast } from 'sonner'
import { generatePassword } from './accounts'
import { BASE_PLAN_ID } from './mock'
import * as servidor from './nuvem'
import { conectado, nutriId } from './nuvem'
import { blankSections, cloneSection, planIntro } from './planBase'
import { defaultSettings, loadState, onOtherTabChange, parseState, saveState, seedState, STATE_KEY, type State } from './storage'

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
  /** Devolve false se não deu para enviar (sem conexão, por exemplo). */
  submitPreRegistration: (answers: Record<string, string>) => Promise<boolean>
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
  /** Registro da própria paciente (água, refeição feita, compras, ciclo, gestação, intestino). */
  addPatientLog: <K extends PatientLogKind>(patientId: string, kind: K, date: string, data: PatientLogData[K]) => void
  updatePatientLog: <K extends PatientLogKind>(id: string, data: PatientLogData[K]) => void
  deletePatientLog: (id: string) => void
  /** Chat: envia uma mensagem e marca como lidas as da outra pessoa. */
  sendMessage: (patientId: string, author: ChatMessage['author'], text: string) => void
  markMessagesRead: (patientId: string, reader: ChatMessage['author']) => void
  /** Retorno da nutricionista num registro do diário. */
  setMealFeedback: (id: string, feedback: string) => void
  /** Envia exame ou documento com o arquivo. Devolve false se não deu. */
  addDocument: (input: Omit<PatientDocument, 'id' | 'path' | 'createdAt'>, file: File) => Promise<boolean>
  /** Endereço para abrir o arquivo (temporário, com o servidor). */
  documentUrl: (doc: PatientDocument) => Promise<string>
  updateDocument: (id: string, update: Partial<PatientDocument>) => void
  deleteDocument: (id: string) => void
  saveMaterial: (material: Omit<Material, 'id' | 'updatedAt'> & { id?: string }) => void
  deleteMaterial: (id: string) => void
  saveEntry: (entry: Omit<FinanceEntry, 'id' | 'createdAt'> & { id?: string }) => void
  deleteEntry: (id: string) => void
  updateAgenda: (agenda: AgendaSettings) => void
  /** Horários ocupados no período (sem dizer de quem). */
  busySlots: (from: Date, to: Date) => Promise<{ start: Date; end: Date }[]>
  /** Pedido de consulta da paciente. Devolve a mensagem de erro ou null. */
  requestAppointment: (patientId: string, start: Date, mode: Appointment['mode'], note?: string) => Promise<string | null>
  /** A paciente confirma ou cancela a própria consulta. */
  myAppointment: (id: string, action: 'confirmar' | 'cancelar') => Promise<string | null>
  completeProfile: (patientId: string, data: { birthDate?: string; phone?: string; preferredName?: string; newsletter?: boolean }) => Promise<boolean>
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

type Store = {
  state: State
  setState: Dispatch<SetStateAction<State>>
  /** Conta logada no Supabase: undefined enquanto confere, null sem login. No modo de teste, sempre undefined. */
  sessionUserId?: string | null
  /** false enquanto os dados do banco ainda estão chegando. */
  ready: boolean
  reload: () => Promise<void>
}

const emptyState = (): State => ({ patients: [], appointments: [], plans: [], sectionTemplates: [], foods: [], accounts: [], mealLogs: [], patientLogs: [], documents: [], materials: [], entries: [], messages: [], settings: defaultSettings })

const StoreContext = createContext<Store | null>(null)
const AppDataContext = createContext<AppData | null>(null)

const statusMessages: Record<AppointmentStatus, string> = {
  solicitada: 'Pedido registrado',
  agendada: 'Consulta reaberta',
  confirmada: 'Consulta confirmada',
  concluida: 'Consulta concluída',
  cancelada: 'Consulta cancelada',
}

/** Mensagens do banco para o pedido de consulta, em português claro. */
const pedidoErros: Record<string, string> = {
  'horario muito proximo': 'Esse horário está muito próximo. Escolha outro com mais antecedência.',
  'horario muito distante': 'Esse horário ainda não está aberto para pedidos.',
  'dia sem atendimento': 'Não há atendimento nesse dia.',
  'fora do horario de atendimento': 'Esse horário está fora do atendimento.',
  'dia bloqueado': 'A agenda está fechada nesse dia.',
  'voce ja tem um pedido aguardando': 'Você já tem um pedido aguardando a resposta da Carolyne.',
  'horario acabou de ser ocupado': 'Esse horário acabou de ser ocupado. Escolha outro.',
  'modalidade indisponivel': 'Essa modalidade não está disponível.',
  'prazo de cancelamento encerrado': 'O prazo para cancelar pelo app acabou. Fale com a Carolyne pelo WhatsApp.',
  'so consultas agendadas podem ser confirmadas': 'Esta consulta não está aguardando confirmação.',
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
function buildAppData(state: State, setState: Store['setState'], reload: Store['reload'], scopeOwnerId?: string): AppData {
  const ownerId = scopeOwnerId ?? nutriId()

  /** Ação que vai direto ao servidor e depois recarrega os dados. */
  const noServidor = (action: () => Promise<unknown>, success: string) =>
    void action()
      .then(() => toast.success(success))
      .catch((error) => toast.error(servidor.mensagemDeErro(error)))
      .finally(() => void reload())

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
    async submitPreRegistration(answers) {
      const patient = patientFromQpc(answers, ownerId)
      if (conectado) {
        try {
          await servidor.enviarPreCadastro(patient)
          return true
        } catch (error) {
          toast.error(servidor.mensagemDeErro(error))
          return false
        }
      }
      setState((current) => ({ ...current, patients: [...current.patients, patient] }))
      return true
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
      if (conectado) return noServidor(() => servidor.situacaoDaConta(id, status === 'bloqueado' ? 'bloqueado' : 'ativo'), accountStatusMessages[status])
      setState((current) => ({ ...current, accounts: current.accounts.map((account) => (account.id === id ? { ...account, status } : account)) }))
      toast.success(accountStatusMessages[status])
    },
    updateProfile(id, update) {
      if (conectado) return noServidor(() => servidor.atualizarPerfil(id, update), 'Perfil salvo')
      setState((current) => ({ ...current, accounts: current.accounts.map((account) => (account.id === id ? { ...account, ...update } : account)) }))
      toast.success('Perfil salvo')
    },
    deleteAccount(id) {
      if (conectado) return noServidor(() => servidor.excluirConta(id), 'Conta excluída')
      setState((current) => ({ ...current, accounts: current.accounts.filter((account) => account.id !== id) }))
      toast.success('Conta excluída')
    },
    updateSettings(update) {
      setState((current) => ({ ...current, settings: { ...current.settings, ...update } }))
      toast.success('Configuração salva')
    },
    revokePatientAccess(patientId) {
      if (conectado) return noServidor(() => servidor.removerAcesso(patientId), 'Acesso removido')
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
    addPatientLog(patientId, kind, date, data) {
      const log: PatientLog = { id: newId('reg'), patientId, kind, date, data, createdAt: new Date().toISOString() }
      setState((current) => ({ ...current, patientLogs: [...current.patientLogs, log] }))
    },
    updatePatientLog(id, data) {
      setState((current) => ({ ...current, patientLogs: current.patientLogs.map((log) => (log.id === id ? { ...log, data } : log)) }))
    },
    sendMessage(patientId, author, text) {
      const message: ChatMessage = { id: newId('msg'), patientId, author, text: text.trim().slice(0, 2000), createdAt: new Date().toISOString() }
      if (!message.text) return
      setState((current) => ({ ...current, messages: [...current.messages, message] }))
    },
    markMessagesRead(patientId, reader) {
      const now = new Date().toISOString()
      const pending = (m: ChatMessage) => m.patientId === patientId && m.author !== reader && !m.readAt
      setState((current) => (current.messages.some(pending) ? { ...current, messages: current.messages.map((m) => (pending(m) ? { ...m, readAt: now } : m)) } : current))
    },
    deletePatientLog(id) {
      setState((current) => ({ ...current, patientLogs: current.patientLogs.filter((log) => log.id !== id) }))
    },
    setMealFeedback(id, feedback) {
      setState((current) => ({ ...current, mealLogs: current.mealLogs.map((log) => (log.id === id ? { ...log, feedback: feedback.trim() || undefined } : log)) }))
      toast.success(feedback.trim() ? 'Retorno enviado à paciente' : 'Retorno apagado')
    },
    async addDocument(input, file) {
      if (file.size > 15 * 1024 * 1024) {
        toast.error('O arquivo passa de 15 MB.')
        return false
      }
      if (!/^(application\/pdf|image\/(jpeg|png))$/.test(file.type)) {
        toast.error('Envie PDF, JPG ou PNG.')
        return false
      }
      const doc = { ...input, id: newId('doc'), createdAt: new Date().toISOString() }
      if (conectado) {
        try {
          await servidor.enviarDocumento(doc, file)
          toast.success('Arquivo enviado')
          await reload()
          return true
        } catch (error) {
          toast.error(servidor.mensagemDeErro(error))
          return false
        }
      }
      // Modo de teste: o arquivo fica no navegador (até 2 MB).
      if (file.size > 2 * 1024 * 1024) {
        toast.error('No modo de teste, o arquivo pode ter até 2 MB.')
        return false
      }
      const path = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.readAsDataURL(file)
      })
      setState((current) => ({ ...current, documents: [{ ...doc, path }, ...current.documents] }))
      toast.success('Arquivo enviado')
      return true
    },
    async documentUrl(doc) {
      return conectado && !doc.path.startsWith('data:') ? servidor.linkDoDocumento(doc.path) : doc.path
    },
    updateDocument(id, update) {
      setState((current) => ({ ...current, documents: current.documents.map((d) => (d.id === id ? { ...d, ...update } : d)) }))
    },
    deleteDocument(id) {
      setState((current) => ({ ...current, documents: current.documents.filter((d) => d.id !== id) }))
      toast.success('Arquivo excluído')
    },
    saveMaterial({ id, ...material }) {
      const saved: Material = { ...material, id: id ?? newId('mat'), updatedAt: new Date().toISOString() }
      setState((current) => ({ ...current, materials: id ? current.materials.map((m) => (m.id === id ? saved : m)) : [saved, ...current.materials] }))
      toast.success(saved.published ? 'Material publicado' : 'Material salvo como rascunho')
    },
    deleteMaterial(id) {
      setState((current) => ({ ...current, materials: current.materials.filter((m) => m.id !== id) }))
      toast.success('Material excluído')
    },
    saveEntry({ id, ...entry }) {
      setState((current) => {
        const existing = current.entries.find((e) => e.id === id)
        const saved: FinanceEntry = { ...entry, id: id ?? newId('fin'), createdAt: existing?.createdAt ?? new Date().toISOString() }
        return { ...current, entries: existing ? current.entries.map((e) => (e.id === id ? saved : e)) : [...current.entries, saved] }
      })
      toast.success('Lançamento salvo')
    },
    deleteEntry(id) {
      setState((current) => ({ ...current, entries: current.entries.filter((e) => e.id !== id) }))
      toast.success('Lançamento excluído')
    },
    updateAgenda(agenda) {
      setState((current) => ({ ...current, settings: { ...current.settings, agenda } }))
      toast.success('Horários de atendimento salvos')
    },
    async busySlots(from, to) {
      if (conectado) return servidor.horariosOcupados(from, to)
      return state.appointments
        .filter((a) => a.status === 'solicitada' || a.status === 'agendada' || a.status === 'confirmada')
        .map((a) => ({ start: new Date(a.start), end: new Date(new Date(a.start).getTime() + a.durationMin * 60000) }))
        .filter((b) => b.end > from && b.start < to)
    },
    async requestAppointment(patientId, start, mode, note) {
      if (conectado) {
        try {
          await servidor.solicitarConsulta(start, mode, note)
          await reload()
          return null
        } catch (error) {
          return pedidoErros[servidor.mensagemDeErro(error)] ?? servidor.mensagemDeErro(error)
        }
      }
      const durationMin = state.settings.agenda.durationMin
      if (findConflict(state.appointments, start, durationMin)) return pedidoErros['horario acabou de ser ocupado']
      const local = new Date(start.getTime() - start.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
      setState((current) => ({ ...current, appointments: [...current.appointments, { id: newId('a'), ownerId, patientId, start: local, durationMin, type: 'retorno', mode, status: 'solicitada', notes: note }] }))
      return null
    },
    async myAppointment(id, action) {
      if (conectado) {
        try {
          await servidor.minhaConsulta(id, action)
          await reload()
          return null
        } catch (error) {
          return pedidoErros[servidor.mensagemDeErro(error)] ?? servidor.mensagemDeErro(error)
        }
      }
      setState((current) => ({ ...current, appointments: current.appointments.map((a) => (a.id === id ? { ...a, status: action === 'confirmar' ? 'confirmada' : 'cancelada' } : a)) }))
      return null
    },
    async completeProfile(patientId, data) {
      if (conectado) {
        try {
          await servidor.completarPerfil({ nascimento: data.birthDate, telefone: data.phone, nomePreferido: data.preferredName, aceitaNovidades: data.newsletter })
          await reload()
          toast.success('Perfil atualizado')
          return true
        } catch (error) {
          toast.error(servidor.mensagemDeErro(error))
          return false
        }
      }
      setState((current) => ({
        ...current,
        patients: current.patients.map((p) => (p.id === patientId ? { ...p, birthDate: data.birthDate || p.birthDate, phone: data.phone || p.phone, preferredName: data.preferredName || p.preferredName } : p)),
      }))
      toast.success('Perfil atualizado')
      return true
    },
    resetDemo() {
      if (conectado) return void toast.error('Com o banco de verdade, os dados de exemplo não podem ser restaurados.')
      setState(seedState())
      toast.success('Dados de exemplo restaurados')
    },
  }
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  return conectado ? <CloudProvider>{children}</CloudProvider> : <LocalProvider>{children}</LocalProvider>
}

/** Modo de teste: tudo no navegador. */
function LocalProvider({ children }: { children: ReactNode }) {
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

  const reload = useCallback(async () => {}, [])
  return <Provide state={state} setState={setState} ready reload={reload}>{children}</Provide>
}

/** Recarrega do banco ao voltar para a página depois deste tempo. */
const REFRESH_MS = 60_000

/** Quem quiser ser avisado de mensagem nova que chegou do servidor (ex.: notificação no celular). */
let aoReceberMensagem: ((m: ChatMessage) => void) | undefined
export function quandoChegarMensagem(fn: ((m: ChatMessage) => void) | undefined) {
  aoReceberMensagem = fn
}

/** Banco de verdade (Supabase): lê ao entrar e grava cada mudança. */
function CloudProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(emptyState)
  const [sessionUserId, setSessionUserId] = useState<string | null>()
  const [ready, setReady] = useState(false)
  /** O que o banco já tem. Cada mudança na tela é comparada com isto. */
  const synced = useRef(state)
  const queue = useRef(Promise.resolve())
  const loadedAt = useRef(0)

  const reload = useCallback(async () => {
    try {
      let next = await servidor.carregar()
      const me = next.accounts.find((account) => account.id === sessionUserId)
      if (me?.role === 'nutricionista' && (await servidor.prepararPrimeiroAcesso(next))) next = await servidor.carregar()
      synced.current = next
      loadedAt.current = Date.now()
      setState(next)
    } catch (error) {
      toast.error(servidor.mensagemDeErro(error))
    } finally {
      setReady(true)
    }
  }, [sessionUserId])

  // Sessão: a do navegador (se houver) e as mudanças de login, logout e link de e-mail.
  useEffect(() => {
    const nuvem = servidor.nuvem!
    void nuvem.auth.getSession().then(({ data }) => setSessionUserId(data.session?.user.id ?? null))
    const { data } = nuvem.auth.onAuthStateChange((_event, session) => setSessionUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (sessionUserId === undefined) return
    setReady(false)
    if (sessionUserId === null) {
      // Sem login só as configurações públicas (cadastro aberto ou fechado, aparência).
      void servidor.aparenciaPublica()
      void servidor.nuvem!
        .from('configuracoes')
        .select('chave, valor')
        .then(
          ({ data }) => {
            const cadastro = data?.find((row) => row.chave === 'cadastro_pacientes')?.valor
            const next = { ...emptyState(), settings: { ...defaultSettings, patientSignUp: cadastro !== false } }
            synced.current = next
            setState(next)
            setReady(true)
          },
          () => setReady(true),
        )
      return
    }
    void reload()
  }, [sessionUserId, reload])

  // Grava em fila, na ordem em que as mudanças aconteceram. Se o banco recusar, avisa e volta ao que está salvo.
  useEffect(() => {
    if (!sessionUserId || state === synced.current) return
    const before = synced.current
    synced.current = state
    queue.current = queue.current
      .then(() => servidor.gravar(before, state))
      .catch((error) => {
        toast.error(servidor.mensagemDeErro(error))
        return reload()
      })
  }, [state, sessionUserId, reload])

  // Mensagens do chat chegam na hora. Entram também no "já salvo", para não serem enviadas de novo.
  useEffect(() => {
    if (!sessionUserId) return
    const juntar = (m: ChatMessage) => (s: State): State =>
      s.messages.some((x) => x.id === m.id) ? { ...s, messages: s.messages.map((x) => (x.id === m.id ? m : x)) } : { ...s, messages: [...s.messages, m] }
    const receber = (m: ChatMessage) => {
      synced.current = juntar(m)(synced.current)
      setState((current) => juntar(m)(current))
      aoReceberMensagem?.(m)
    }
    return servidor.ouvirMensagens(receber, receber)
  }, [sessionUserId])

  // Ao voltar para a aba, busca o que mudou em outro aparelho.
  useEffect(() => {
    const onFocus = () => {
      if (sessionUserId && Date.now() - loadedAt.current > REFRESH_MS) queue.current = queue.current.then(reload)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [sessionUserId, reload])

  return (
    <Provide state={state} setState={setState} sessionUserId={sessionUserId} ready={ready} reload={reload}>
      {children}
    </Provide>
  )
}

function Provide({ children, ...store }: Store & { children: ReactNode }) {
  const { state, setState, sessionUserId, ready, reload } = store
  const value = useMemo(() => ({ state, setState, sessionUserId, ready, reload }), [state, setState, sessionUserId, ready, reload])
  const data = useMemo(() => buildAppData(state, setState, reload), [state, setState, reload])
  return (
    <StoreContext.Provider value={value}>
      <AppDataContext.Provider value={data}>{children}</AppDataContext.Provider>
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore precisa estar dentro de AppDataProvider')
  return context
}

/** Dentro do painel: só os registros da nutricionista dona; contas e configurações continuam completas. */
export function NutritionistData({ ownerId, children }: { ownerId: string; children: ReactNode }) {
  const store = useContext(StoreContext)
  if (!store) throw new Error('NutritionistData precisa estar dentro de AppDataProvider')
  const { state, setState, reload } = store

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
      // Registros não têm dona: valem os das pacientes que estão no painel.
      patientLogs: state.patientLogs.filter((log) => state.patients.some((p) => p.id === log.patientId && p.ownerId === ownerId)),
      messages: state.messages.filter((m) => state.patients.some((p) => p.id === m.patientId && p.ownerId === ownerId)),
    }
    return buildAppData(scoped, setState, reload, ownerId)
  }, [state, setState, reload, ownerId])

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData precisa estar dentro de AppDataProvider')
  return context
}
