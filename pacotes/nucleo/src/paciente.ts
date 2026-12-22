// Regras da área da paciente: meta de água vinda do plano, idade gestacional e resumo do dia.
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import { feriadoEm } from './feriados'
import type { AgendaSettings, MealPlan, PatientLog, PatientLogData, PatientLogKind } from './types'

/** Dia de hoje no formato dos registros (yyyy-MM-dd, horário do aparelho). */
export const dayKey = (date = new Date()) => format(date, 'yyyy-MM-dd')

/**
 * Meta de água escrita pela nutricionista no plano, como "3,0 a 3,5 litros por dia" ou "2000 ml".
 * Usa o menor valor da faixa para a barra de progresso. Sem número e unidade (litros ou ml), não inventa meta.
 */
export function waterGoalFromText(text: string | undefined): number | undefined {
  if (!text) return undefined
  const numbers = [...text.matchAll(/(\d+(?:[.,]\d+)?)/g)].map((m) => Number(m[1].replace(',', '.')))
  if (numbers.length === 0) return undefined
  const value = Math.min(...numbers)
  // Só com a unidade escrita: "3 garrafas" não vira meta.
  const inMl = /\d\s*ml\b/i.test(text) || /\bml\b/i.test(text)
  const inLiters = /\d\s*l\b/i.test(text) || /\blitros?\b/i.test(text)
  if (!inMl && !inLiters) return undefined
  const ml = inMl ? value : value * 1000
  return ml >= 500 && ml <= 8000 ? Math.round(ml) : undefined
}

export function waterGoalFromPlan(plan: MealPlan | undefined) {
  const section = plan?.sections.find((s) => s.kind === 'agua')
  if (!section) return undefined
  const ml = waterGoalFromText(section.detail) ?? waterGoalFromText(section.title)
  return ml ? { ml, label: section.detail ?? section.title, tip: section.intro } : undefined
}

/**
 * Idade gestacional e data provável do parto pela DUM (regra de Naegele: DUM + 280 dias).
 * É uma estimativa inicial; a datação é revisada no acompanhamento.
 */
export function gestationalAge(lastPeriod: string, today = new Date()) {
  const dum = parseISO(lastPeriod)
  const days = differenceInCalendarDays(today, dum)
  if (Number.isNaN(days) || days < 0 || days > 300) return undefined
  return { weeks: Math.floor(days / 7), days: days % 7, dueDate: format(addDays(dum, 280), 'yyyy-MM-dd') }
}

/** Registros de um tipo, do mais novo para o mais antigo. */
export function logsOf<K extends PatientLogKind>(logs: PatientLog[], patientId: string, kind: K) {
  return logs
    .filter((log): log is PatientLog<K> => log.patientId === patientId && log.kind === kind)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export const latestOf = <K extends PatientLogKind>(logs: PatientLog[], patientId: string, kind: K) => logsOf(logs, patientId, kind)[0]

/** Água tomada num dia, em ml. */
/** Meta diária que a paciente definiu para si (o registro mais recente com meta). 0 ou nada = usar a recomendada. */
export function myWaterGoal(logs: PatientLog[], patientId: string): number | undefined {
  const ultima = logsOf(logs, patientId, 'agua')
    .filter((log) => (log.data as PatientLogData['agua']).meta !== undefined)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const meta = ultima && (ultima.data as PatientLogData['agua']).meta
  return meta && meta > 0 ? meta : undefined
}

/** Água do dia em ml. Retiradas são registros negativos; o total nunca fica abaixo de zero. */
export const waterOn = (logs: PatientLog[], patientId: string, date: string) =>
  Math.max(
    0,
    logsOf(logs, patientId, 'agua')
      .filter((log) => log.date === date)
      .reduce((total, log) => total + ((log.data as PatientLogData['agua']).ml || 0), 0),
  )

// ============================================================
// Horários livres para a paciente pedir consulta
// ============================================================


const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

/**
 * Horários que a paciente pode pedir: dentro dos dias e do horário de atendimento, com a antecedência
 * mínima, fora dos dias bloqueados e dos feriados nacionais (se ela não abriu) e sem bater com horários ocupados. O servidor confere tudo de novo.
 */
export function freeSlots(settings: AgendaSettings, busy: { start: Date; end: Date }[], now = new Date()) {
  const slots: Date[] = []
  const earliest = now.getTime() + settings.noticeHours * 3600_000
  const startMin = minutes(settings.start)
  const endMin = minutes(settings.end)
  for (let d = 0; d <= settings.daysAhead; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d)
    const key = dayKey(day)
    if (!settings.days.includes(day.getDay()) || settings.blocked.includes(key)) continue
    if (!settings.openOnHolidays && feriadoEm(key)) continue
    for (let m = startMin; m + settings.durationMin <= endMin; m += settings.durationMin) {
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60)
      const end = new Date(start.getTime() + settings.durationMin * 60_000)
      if (start.getTime() < earliest) continue
      if (busy.some((b) => b.start < end && b.end > start)) continue
      slots.push(start)
    }
  }
  return slots
}

export const defaultAgenda: AgendaSettings = {
  durationMin: 60,
  days: [1, 2, 3, 4, 5],
  start: '08:00',
  end: '18:00',
  noticeHours: 24,
  cancelHours: 24,
  daysAhead: 30,
  modes: ['presencial', 'online'],
  blocked: [],
}
