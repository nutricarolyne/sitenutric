// Regras da área da paciente: meta de água vinda do plano, idade gestacional e resumo do dia.
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import type { MealPlan, PatientLog, PatientLogData, PatientLogKind } from './types'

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
export const waterOn = (logs: PatientLog[], patientId: string, date: string) =>
  logsOf(logs, patientId, 'agua')
    .filter((log) => log.date === date)
    .reduce((total, log) => total + ((log.data as PatientLogData['agua']).ml || 0), 0)
