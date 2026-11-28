// Tipos de dados compartilhados: paciente, consulta, dieta, conta e configurações.
export type PatientStatus = 'pre-cadastro' | 'ativo' | 'inativo'

export interface Measurement {
  id: string
  /** yyyy-MM-dd */
  date: string
  /** Chaves definidas em config/antropometria.ts. */
  values: Record<string, number | undefined>
}

export interface ExamEvaluation {
  id: string
  /** yyyy-MM-dd */
  date: string
  /** Por id do exame (config/exames.ts); texto para aceitar vírgula e resultados não numéricos. */
  values: Record<string, string>
}

export interface BowelRecord {
  id: string
  /** yyyy-MM-dd */
  date: string
  bristol?: number
  urine?: number
  weightKg?: number
}

export interface Payment {
  id: string
  /** yyyy-MM-dd */
  date: string
  description: string
  amount: string
  method: string
  paid: boolean
  notes?: string
}

export interface Patient {
  id: string
  /** Conta da nutricionista dona do registro. Uma nutricionista não vê os dados da outra. */
  ownerId: string
  name: string
  status: PatientStatus
  origin: 'presencial' | 'link'
  /** yyyy-MM-dd */
  birthDate?: string
  cpf?: string
  phone?: string
  email?: string
  address?: string
  maritalStatus?: string
  profession?: string
  heightCm?: number
  goal?: string
  notes?: string
  /** Respostas originais do questionário pré-consulta. */
  answers?: Record<string, string>
  /** Campos das abas do prontuário, por chave (config/prontuario.ts). */
  record: Record<string, string>
  measurements: Measurement[]
  exams: ExamEvaluation[]
  bowel: BowelRecord[]
  payments: Payment[]
}

export type AppointmentType = 'primeira' | 'retorno'
export type AppointmentMode = 'presencial' | 'online'
export type AppointmentStatus = 'agendada' | 'confirmada' | 'concluida' | 'cancelada'

export interface Appointment {
  id: string
  /** Conta da nutricionista dona do registro. Uma nutricionista não vê os dados da outra. */
  ownerId: string
  patientId: string
  /** Horário local: yyyy-MM-ddTHH:mm */
  start: string
  durationMin: number
  type: AppointmentType
  mode: AppointmentMode
  status: AppointmentStatus
  notes?: string
}

export interface PlanGroup {
  id: string
  /** Ex.: "Opção 1", "Proteína (escolher 1)". */
  title: string
  /** Uma linha por item. */
  body: string
}

export type PlanSectionKind = 'refeicao' | 'texto' | 'agua'

export interface PlanSection {
  id: string
  kind: PlanSectionKind
  title: string
  /** Horário da refeição ou meta de água. */
  detail?: string
  intro?: string
  groups: PlanGroup[]
  notes?: string
}

export interface MealPlan {
  id: string
  /** Conta da nutricionista dona do registro. Uma nutricionista não vê os dados da outra. */
  ownerId: string
  /** Sem paciente, o plano é um modelo. */
  patientId?: string
  name: string
  intro: string
  status: 'rascunho' | 'ativo' | 'arquivado'
  updatedAt: string
  sections: PlanSection[]
}

export type AccountRole = 'admin' | 'nutricionista' | 'paciente'
/** Sem status, a conta está ativa. */
export type AccountStatus = 'pendente' | 'ativo' | 'recusado' | 'bloqueado'

export interface Account {
  id: string
  email: string
  /** Só para o modo de teste. No servidor, a senha nunca fica guardada assim. */
  password: string
  role: AccountRole
  status?: AccountStatus
  /** ISO, só nas contas criadas pelo site. */
  createdAt?: string
  patientId?: string
  /** Só números. */
  cpf?: string
  /** Perfil da nutricionista (e nome do admin). Os dados da paciente ficam na ficha dela. */
  name?: string
  /** Como as pacientes chamam a nutricionista, por exemplo "Carol". */
  shortName?: string
  phone?: string
  crn?: string
}

/** Regras do site que o admin pode mudar. */
export interface SiteSettings {
  patientSignUp: boolean
  /** Pacientes podem calcular nutrientes da foto do prato com IA (precisa da chave da OpenAI). */
  mealAnalysis: boolean
}

export interface FoodItem {
  id: string
  /** Conta da nutricionista dona do registro. Uma nutricionista não vê os dados da outra. */
  ownerId: string
  category: string
  /** Texto com a medida, como vai para o plano. */
  label: string
}

export interface SectionTemplate {
  id: string
  /** Conta da nutricionista dona do registro. Uma nutricionista não vê os dados da outra. */
  ownerId: string
  name: string
  section: PlanSection
}

export interface Nutrients {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
}

export interface MealAnalysisItem extends Nutrients {
  food: string
  /** Medida caseira, como a IA descreveu. */
  portion: string
  grams: number
}

/** Estimativa da IA a partir da foto. Não substitui a avaliação da nutricionista. */
export interface MealAnalysis {
  items: MealAnalysisItem[]
  /** Soma dos itens, calculada pelo núcleo. */
  totals: Nutrients
  confidence: 'baixa' | 'media' | 'alta'
  notes: string
  model: string
  analyzedAt: string
}

/** Registro do diário alimentar da paciente. */
export interface MealLog {
  id: string
  /** Nutricionista da paciente: só ela vê o diário. */
  ownerId: string
  patientId: string
  createdAt: string
  meal: string
  note?: string
  /** Miniatura da foto (data URL JPEG), pequena para caber no navegador. */
  photo?: string
  analysis?: MealAnalysis
}

/** O que a paciente registra no app. A nutricionista acompanha; nada disso é diagnóstico. */
export type PatientLogKind = 'agua' | 'refeicao' | 'compras' | 'ciclo' | 'gestacao' | 'intestino'

export interface ShoppingItem {
  id: string
  text: string
  done: boolean
  /** Refeição do plano de onde o item veio, se veio de lá. */
  from?: string
}

/** Conteúdo de cada tipo de registro. */
export interface PatientLogData {
  agua: { ml: number }
  /** Refeição do plano marcada como feita no dia. */
  refeicao: { sectionId: string; title: string }
  /** A lista de compras inteira (um registro por paciente, o mais recente vale). */
  compras: { items: ShoppingItem[] }
  ciclo: { symptoms: string[]; note?: string; menstruating?: boolean }
  /** Situação atual (o mais recente vale). */
  gestacao: { pregnant: boolean; lastPeriod?: string }
  intestino: { bristol?: number; symptoms: string[]; note?: string }
}

export interface PatientLog<K extends PatientLogKind = PatientLogKind> {
  id: string
  patientId: string
  kind: K
  /** yyyy-MM-dd: o dia a que o registro se refere. */
  date: string
  data: PatientLogData[K]
  /** ISO */
  createdAt: string
}
