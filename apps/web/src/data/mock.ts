import { newId } from '@nutri/nucleo/ids'
import type { Appointment, AppointmentStatus, FinanceEntry, Material, MealLog, MealPlan, Measurement, Patient, PatientLog, SectionTemplate } from '@nutri/nucleo/types'
import { addDays, format, isBefore, parseISO, startOfDay, subMonths } from 'date-fns'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'
import { baseSections, cloneSection, planIntro } from './planBase'

// Dados fictícios da Carolyne, gerados em relação à data de hoje para o painel nunca abrir vazio.

const ownerId = DEFAULT_NUTRITIONIST_ID

const dateAgo = (months: number) => format(subMonths(new Date(), months), 'yyyy-MM-dd')
const daysAgo = (days: number) => format(addDays(new Date(), -days), 'yyyy-MM-dd')

function measurement(monthsAgo: number, values: Measurement['values']): Measurement {
  return { id: newId('m'), date: dateAgo(monthsAgo), values }
}

function patient(data: Pick<Patient, 'id' | 'name'> & Partial<Patient>): Patient {
  return { ownerId, status: 'ativo', origin: 'presencial', record: {}, measurements: [], exams: [], bowel: [], payments: [], ...data }
}

export const seedPatients = (): Patient[] => [
  patient({
    id: 'p1',
    name: 'Ana Beatriz Moreira',
    birthDate: '1991-03-14',
    phone: '(31) 90000-0001',
    email: 'ana.moreira@exemplo.com',
    profession: 'Professora',
    heightCm: 165,
    goal: 'Emagrecimento e controle da SOP',
    notes: 'Prefere refeições rápidas no almoço.',
    record: {
      'cadastro.queixa': 'Dificuldade para emagrecer e ciclos irregulares',
      'cadastro.primeiraConsulta': dateAgo(6),
      'anamnese.patologias': 'SOP',
      'anamnese.medicamentos': 'Metformina 500 mg',
      'anamnese.alergias': 'Nenhuma',
      'anamnese.intolerancias': 'Lactose',
      'anamnese.pratica': 'Sim',
      'anamnese.modalidade': 'Musculação, 3x por semana',
      'anamnese.horasSono': 'Entre 6 e 7 horas',
      'inquerito.gosta': 'Frutas, café, frango',
      'inquerito.naoGosta': 'Fígado, jiló',
      'mulher.sop.confirmado': 'Sim',
      'mulher.sop.ciclos': 'Sim',
      'mulher.sop.resistencia': 'Sim',
      'mulher.tpm.colica': '2',
      'mulher.tpm.inchaco': '2',
      'mulher.tpm.irritabilidade': '1',
      'mulher.fert.deseja': 'Não',
      'mapa.digestivo.Gases': '2',
      'mapa.digestivo.Distensão abdominal': '3',
      'mapa.energia.Fadiga': '3',
      'mapa.glicemico.Vontade de doce': '4',
      'mapa.hormonal.Ciclo irregular': '4',
      'mapa.hormonal.Retenção hídrica': '2',
      'mapa.emocional.Ansiedade': '2',
    },
    measurements: [
      measurement(6, { peso: 78.4, altura: 1.65, gordura: 34, musculo: 27.1, cinturaMinima: 92, quadril: 110 }),
      measurement(4, { peso: 75.9, altura: 1.65, gordura: 32.5, musculo: 27.9, cinturaMinima: 89, quadril: 108 }),
      measurement(2, { peso: 73.8, altura: 1.65, gordura: 31, musculo: 28.6, cinturaMinima: 86, quadril: 106 }),
      measurement(0, { peso: 72.1, altura: 1.65, gordura: 29.8, musculo: 29.2, visceral: 11, idadeCorporal: 37, agua: 49.5, ossea: 2.4, cinturaMinima: 84, quadril: 105 }),
    ],
    exams: [
      {
        id: 'e1',
        date: dateAgo(6),
        values: { 'hemoglobina-glicada': '6,1', 'glicemia-jejum': '104', 'insulina-jejum': '16', ferritina: '38', 'vitamina-d': '22', triglicerideos: '180', tsh: '2,1' },
      },
      {
        id: 'e2',
        date: dateAgo(1),
        values: { 'hemoglobina-glicada': '5,5', 'glicemia-jejum': '93', 'insulina-jejum': '9', ferritina: '62', 'vitamina-d': '34', triglicerideos: '120', tsh: '2,3' },
      },
    ],
    bowel: [
      { id: 'i1', date: dateAgo(6), bristol: 2, urine: 5, weightKg: 78.4 },
      { id: 'i2', date: dateAgo(0), bristol: 4, urine: 3, weightKg: 72.1 },
    ],
    payments: [
      { id: 'f1', date: dateAgo(6), description: 'Primeira consulta', amount: '350,00', method: 'Pix', paid: true },
      { id: 'f2', date: dateAgo(1), description: 'Retorno', amount: '200,00', method: 'Pix', paid: true },
    ],
  }),
  patient({
    id: 'p2',
    name: 'Beatriz Tavares',
    birthDate: '1986-08-02',
    phone: '(31) 90000-0002',
    email: 'beatriz.tavares@exemplo.com',
    heightCm: 170,
    goal: 'Fertilidade',
    record: {
      'mulher.fert.deseja': 'Sim',
      'mulher.fert.tentando': 'Sim',
      'mulher.fert.meses': '14',
      'mulher.fert.ciclo': 'Irregular',
      'mulher.fert.duracao': '34',
      'mulher.fert.acidoFolico': 'Não',
    },
    measurements: [measurement(3, { peso: 64.2, altura: 1.7, gordura: 26 }), measurement(1, { peso: 65, altura: 1.7, gordura: 25.5 })],
  }),
  patient({
    id: 'p3',
    name: 'Camila Rocha',
    birthDate: '1998-11-23',
    phone: '(31) 90000-0003',
    email: 'camila.rocha@exemplo.com',
    heightCm: 170,
    goal: 'Reeducação alimentar',
    notes: 'Vegetariana.',
    measurements: [measurement(2, { peso: 68.5, cinturaMinima: 78 }), measurement(1, { peso: 67.8, cinturaMinima: 77 })],
  }),
  patient({
    id: 'p4',
    name: 'Daniela Fontes',
    birthDate: '1979-05-30',
    phone: '(31) 90000-0004',
    heightCm: 162,
    goal: 'Endometriose',
    record: { 'mulher.endo.confirmado': 'Sim', 'mulher.endo.pelvica': '3', 'mulher.endo.dispareunia': '2' },
    measurements: [measurement(5, { peso: 76.3 }), measurement(3, { peso: 74.1 }), measurement(1, { peso: 72.6 })],
  }),
  patient({
    id: 'p5',
    name: 'Elisa Nakamura',
    birthDate: '1994-01-09',
    phone: '(31) 90000-0005',
    email: 'elisa.nakamura@exemplo.com',
    heightCm: 158,
    goal: 'Nutrição na gestação',
    // Gestante de cerca de 22 semanas, para o painel mostrar a datação e o ganho de peso.
    record: {
      'mulher.gestAtual.gestante': 'Sim',
      'mulher.gestAtual.dum': daysAgo(22 * 7 + 3),
      'mulher.gestAtual.pesoPre': '56',
      'mulher.gestAtual.risco': 'Habitual',
      'mulher.gestAtual.nauseas': '1',
      'mulher.gestAtual.azia': '2',
      'mulher.gestAtual.suplementos': 'Ácido fólico e ferro, prescritos pela obstetra.',
      'mulher.gest.gestacoes': '1',
    },
    measurements: [measurement(3, { peso: 57.4 }), measurement(1, { peso: 61.2 })],
  }),
  patient({
    id: 'p6',
    name: 'Fernanda Lopes',
    birthDate: '1989-07-17',
    phone: '(31) 90000-0006',
    heightCm: 168,
    goal: 'Emagrecimento',
    notes: 'Corredora, treina para meia maratona.',
    measurements: [measurement(4, { peso: 62, cinturaMinima: 70, gordura: 22 }), measurement(2, { peso: 61.4, cinturaMinima: 69, gordura: 21 })],
  }),
  patient({
    id: 'p7',
    name: 'Graziela Prado',
    birthDate: '1975-12-05',
    phone: '(31) 90000-0007',
    heightCm: 164,
    goal: 'Climatério',
    record: { 'mulher.clim.fogachos': '3', 'mulher.clim.suor': '2', 'mulher.clim.insonia': '3' },
    measurements: [measurement(5, { peso: 71 }), measurement(3, { peso: 69.7 })],
  }),
  patient({
    id: 'p8',
    name: 'Helena Duarte',
    birthDate: '2001-04-21',
    phone: '(31) 90000-0008',
    email: 'helena.duarte@exemplo.com',
    heightCm: 162,
    goal: 'Reeducação alimentar',
  }),
  patient({
    id: 'p9',
    name: 'Júlia Castro',
    birthDate: '1983-09-12',
    phone: '(31) 90000-0009',
    heightCm: 160,
    goal: 'Emagrecimento',
    status: 'inativo',
    measurements: [measurement(10, { peso: 70.4 }), measurement(8, { peso: 68.9 })],
  }),
]

function appointment(
  id: string,
  patientId: string,
  dayOffset: number,
  time: string,
  options: { type?: Appointment['type']; mode?: Appointment['mode']; status?: AppointmentStatus; durationMin?: number } = {},
): Appointment {
  const start = `${format(addDays(startOfDay(new Date()), dayOffset), 'yyyy-MM-dd')}T${time}`
  const status = options.status ?? 'agendada'
  return {
    id,
    ownerId,
    patientId,
    start,
    durationMin: options.durationMin ?? 60,
    type: options.type ?? 'retorno',
    mode: options.mode ?? 'presencial',
    // Consultas que já passaram aparecem como concluídas, salvo se foram canceladas.
    status: status !== 'cancelada' && isBefore(parseISO(start), new Date()) ? 'concluida' : status,
  }
}

export const seedAppointments = (): Appointment[] => [
  appointment('a1', 'p1', 0, '08:30', { status: 'confirmada' }),
  appointment('a2', 'p3', 0, '10:00', { mode: 'online', status: 'confirmada' }),
  appointment('a3', 'p8', 0, '14:00', { type: 'primeira', durationMin: 90 }),
  appointment('a4', 'p2', 0, '16:30', { mode: 'online' }),
  appointment('a5', 'p4', 1, '09:00', { status: 'confirmada' }),
  appointment('a6', 'p5', 1, '11:00'),
  appointment('a7', 'p1', 14, '08:30'),
  appointment('a8', 'p3', 3, '15:00', { mode: 'online' }),
  appointment('a9', 'p2', 21, '17:00'),
  appointment('a10', 'p4', 30, '09:00'),
  appointment('a11', 'p1', -30, '08:30'),
  appointment('a12', 'p2', -28, '16:30', { mode: 'online' }),
  appointment('a13', 'p3', -30, '10:00', { mode: 'online' }),
  appointment('a14', 'p4', -32, '09:00'),
  appointment('a15', 'p5', -31, '11:00', { type: 'primeira', durationMin: 90 }),
  appointment('a16', 'p6', -60, '07:30'),
  appointment('a17', 'p7', -90, '18:00'),
  appointment('a18', 'p6', -12, '07:30', { status: 'cancelada' }),
  appointment('a19', 'p9', -240, '13:00'),
]

export const BASE_PLAN_ID = 'modelo-base'

export function seedPlans(): MealPlan[] {
  const now = new Date().toISOString()
  return [
    { id: BASE_PLAN_ID, ownerId, name: 'Plano base', intro: planIntro, status: 'rascunho', updatedAt: now, sections: baseSections() },
    {
      id: 'plano-p1',
      ownerId,
      patientId: 'p1',
      name: 'Plano alimentar',
      intro: planIntro,
      status: 'ativo',
      updatedAt: now,
      sections: baseSections(),
    },
  ]
}

export function seedSectionTemplates(): SectionTemplate[] {
  return baseSections().map((section) => ({ id: newId('t'), ownerId, name: section.title, section: cloneSection(section) }))
}

/** Registros fictícios do diário, sem foto e sem análise da IA, para a tela não abrir vazia. */
export function seedMealLogs(): MealLog[] {
  const at = (daysAgo: number, time: string) => `${format(addDays(startOfDay(new Date()), -daysAgo), 'yyyy-MM-dd')}T${time}:00`
  return [
    { id: 'diario-1', ownerId, patientId: 'p1', createdAt: new Date(at(0, '12:40')).toISOString(), meal: 'Almoço', note: 'Consegui incluir os legumes que deixei prontos no domingo.' },
    { id: 'diario-2', ownerId, patientId: 'p2', createdAt: new Date(at(0, '08:15')).toISOString(), meal: 'Café da manhã', note: 'Ovos mexidos e mamão. Tomei café sem açúcar pela primeira vez.' },
    { id: 'diario-3', ownerId, patientId: 'p3', createdAt: new Date(at(1, '16:30')).toISOString(), meal: 'Lanche da tarde', note: 'Iogurte natural com morango. Senti mais saciedade do que com o biscoito.' },
    { id: 'diario-4', ownerId, patientId: 'p1', createdAt: new Date(at(2, '20:05')).toISOString(), meal: 'Jantar', note: 'Sopa de legumes. Cheguei tarde e com muita fome.' },
    { id: 'diario-5', ownerId, patientId: 'p4', createdAt: new Date(at(3, '13:10')).toISOString(), meal: 'Almoço', note: 'Comi fora, no restaurante da empresa. Montei o prato pensando no que conversamos.' },
  ]
}

/** Registros de exemplo da Ana no app: água de hoje e um check-in do intestino. */
export function seedPatientLogs(): PatientLog[] {
  const today = format(new Date(), 'yyyy-MM-dd')
  const at = (hour: string) => new Date(`${today}T${hour}:00`).toISOString()
  return [
    { id: 'reg-1', patientId: 'p1', kind: 'agua', date: today, data: { ml: 500 }, createdAt: at('08:10') },
    { id: 'reg-2', patientId: 'p1', kind: 'agua', date: today, data: { ml: 300 }, createdAt: at('10:30') },
    { id: 'reg-3', patientId: 'p1', kind: 'intestino', date: today, data: { bristol: 4, symptoms: [] }, createdAt: at('09:00') },
  ]
}

export function seedMaterials(): Material[] {
  const updatedAt = new Date().toISOString()
  return [
    {
      id: 'mat-1',
      title: 'Como montar um prato equilibrado',
      kind: 'guia',
      text: 'Metade do prato com legumes e verduras.\nUm quarto com proteína (frango, ovos, peixe, carne ou leguminosas).\nUm quarto com carboidrato (arroz, batata, mandioca).\nUm fio de azeite e tempero natural.',
      published: true,
      updatedAt,
    },
    {
      id: 'mat-2',
      title: 'Overnight oats de banana',
      kind: 'receita',
      text: '3 colheres de aveia, 1 iogurte natural, 1/2 banana amassada e canela.\nMisture tudo num pote, deixe na geladeira durante a noite e coma pela manhã.',
      published: true,
      updatedAt,
    },
    { id: 'mat-3', title: 'Hidratação no calor', kind: 'orientacao', text: 'Leve uma garrafinha com você e beba aos poucos ao longo do dia. Água saborizada com limão ou hortelã também vale.', patientId: 'p1', published: true, updatedAt },
  ]
}

export function seedEntries(): FinanceEntry[] {
  const day = (offset: number) => format(addDays(new Date(), offset), 'yyyy-MM-dd')
  const createdAt = new Date().toISOString()
  return [
    { id: 'lan-1', patientId: 'p1', description: 'Primeira consulta', amountCents: 35000, dueDate: day(-60), paidAt: day(-60), method: 'pix', createdAt },
    { id: 'lan-2', patientId: 'p1', description: 'Pacote de acompanhamento', amountCents: 30000, dueDate: day(-30), paidAt: day(-29), method: 'cartao', installment: '1/2', createdAt },
    { id: 'lan-3', patientId: 'p1', description: 'Pacote de acompanhamento', amountCents: 30000, dueDate: day(5), installment: '2/2', createdAt },
    { id: 'lan-4', patientId: 'p2', description: 'Retorno', amountCents: 25000, dueDate: day(-3), createdAt },
  ]
}
