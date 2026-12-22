// Regras da gestação e de quem tenta engravidar: momento da paciente, datação, trimestre, ganho de peso e ciclo.
import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import { gestationalAge } from './paciente'
import type { PatientLog } from './types'

type Rec = Record<string, string | undefined>

export type Momento =
  | { tipo: 'gestante'; dum?: string; pelo?: 'ultrassom' | 'dum' }
  | { tipo: 'amamentando' }
  | { tipo: 'tentante' }

const numero = (value?: string) => {
  const n = Number(String(value ?? '').replace(',', '.'))
  return value && Number.isFinite(n) ? n : undefined
}

/**
 * DUM equivalente pelo ultrassom: data do exame menos a idade gestacional medida nele.
 * O ultrassom do 1º trimestre é a datação mais confiável; por isso tem preferência sobre a DUM.
 */
export function dumPeloUltrassom(dataExame?: string, semanas?: string, dias?: string) {
  const s = numero(semanas)
  if (!dataExame || s === undefined) return undefined
  const total = s * 7 + (numero(dias) ?? 0)
  if (total <= 0 || total > 300) return undefined
  return format(addDays(parseISO(dataExame), -total), 'yyyy-MM-dd')
}

/**
 * Momento da paciente. O que a nutricionista marcou no prontuário vale mais;
 * sem marcação, vale o que a paciente informou no app ("Você está grávida?").
 */
export function momentoDaPaciente(record: Rec, logs: PatientLog[] = [], patientId?: string): Momento | undefined {
  const marcado = record['mulher.gestAtual.gestante']
  const doApp = patientId
    ? logs
        .filter((log) => log.patientId === patientId && log.kind === 'gestacao')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
    : undefined
  const appData = doApp?.data as { pregnant?: boolean; lastPeriod?: string } | undefined
  const gestante = marcado ? marcado === 'Sim' : appData?.pregnant === true
  if (gestante) {
    const usg = dumPeloUltrassom(record['mulher.gestAtual.usgData'], record['mulher.gestAtual.usgSemanas'], record['mulher.gestAtual.usgDias'])
    if (usg) return { tipo: 'gestante', dum: usg, pelo: 'ultrassom' }
    const dum = record['mulher.gestAtual.dum'] || appData?.lastPeriod
    return { tipo: 'gestante', dum: dum || undefined, pelo: dum ? 'dum' : undefined }
  }
  if (record['mulher.pos.amamentando'] === 'Sim') return { tipo: 'amamentando' }
  if (record['mulher.fert.tentando'] === 'Sim') return { tipo: 'tentante' }
  return undefined
}

/** Trimestre pela idade gestacional em semanas completas: até 13 é o 1º, de 14 a 27 o 2º, de 28 em diante o 3º. */
export function trimestre(semanas: number): 1 | 2 | 3 {
  return semanas < 14 ? 1 : semanas < 28 ? 2 : 3
}

/** Idade gestacional com trimestre, ou nada se a data não fizer sentido. */
export function gestacaoHoje(dum?: string, hoje = new Date()) {
  const idade = dum ? gestationalAge(dum, hoje) : undefined
  return idade && { ...idade, trimestre: trimestre(idade.weeks) }
}

export interface FaixaDeGanho {
  estado: string
  min: number
  max: number
}

/**
 * Ganho de peso total recomendado na gestação pelo IMC pré-gestacional.
 * Fonte: Kac et al., 2021, adotado na Caderneta da Gestante do Ministério da Saúde (2022).
 */
export function faixaDeGanho(imcPre: number): FaixaDeGanho {
  if (imcPre < 18.5) return { estado: 'Baixo peso', min: 9.7, max: 12.2 }
  if (imcPre < 25) return { estado: 'Eutrofia', min: 8, max: 12 }
  if (imcPre < 30) return { estado: 'Sobrepeso', min: 7, max: 9 }
  return { estado: 'Obesidade', min: 5, max: 7.2 }
}

export const fonteDaFaixa = 'Kac et al., 2021 · Caderneta da Gestante (Ministério da Saúde, 2022)'

/** Primeiros dias de cada menstruação: um dia menstruada cujo dia anterior não foi registrado assim. */
export function iniciosDeCiclo(diasMenstruada: string[]) {
  const dias = [...new Set(diasMenstruada)].sort()
  const set = new Set(dias)
  return dias.filter((dia) => !set.has(format(addDays(parseISO(dia), -1), 'yyyy-MM-dd')))
}

/**
 * Resumo do ciclo pelos inícios registrados. Intervalos fora de 15 a 60 dias são ignorados
 * (provavelmente um mês sem registro), para não distorcer a média.
 */
export function resumoDoCiclo(inicios: string[]) {
  const ordenados = [...inicios].sort()
  const duracoes: number[] = []
  for (let i = 1; i < ordenados.length; i++) {
    const d = differenceInCalendarDays(parseISO(ordenados[i]), parseISO(ordenados[i - 1]))
    if (d >= 15 && d <= 60) duracoes.push(d)
  }
  const ultimas = duracoes.slice(-6)
  return {
    ultimoInicio: ordenados.at(-1),
    ultimaDuracao: duracoes.at(-1),
    media: ultimas.length ? Math.round(ultimas.reduce((a, b) => a + b, 0) / ultimas.length) : undefined,
    variacao: ultimas.length > 1 ? Math.max(...ultimas) - Math.min(...ultimas) : undefined,
    ciclosContados: ultimas.length,
  }
}
