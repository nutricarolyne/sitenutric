// Regras clínicas do prontuário da Carolyne. Apoio ao raciocínio clínico nutricional, não constituem diagnóstico médico.
import { metabolicSystems, symptomKey } from './metodologia/mapaMetabolico'
import type { Measurement } from './types'

export type Severity = 'none' | 'good' | 'attention' | 'high' | 'critical'

export function parseNumber(value: string | undefined) {
  if (value == null) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  // "4.000" é milhar e "5,7" é decimal, como nos laudos. Um ponto sem milhar continua decimal: "5.7".
  const normalized = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(trimmed) ? trimmed.replace(/\./g, '').replace(',', '.') : trimmed.replace(',', '.')
  const number = Number(normalized)
  return Number.isFinite(number) ? number : undefined
}

/* ---------- Exames ---------- */

export type ExamStatus = { mark: 'ok' | 'alto' | 'baixo'; label: string } | null

export function examStatus(reference: string, rawValue: string | undefined): ExamStatus {
  const value = parseNumber(rawValue)
  if (value === undefined) return null
  const ref = reference.replace('%', '').trim()

  const upper = ref.match(/^<(.+)$/)
  if (upper) {
    const limit = parseNumber(upper[1])!
    return value < limit ? { mark: 'ok', label: 'Dentro da referência' } : { mark: 'alto', label: 'Acima da referência' }
  }
  const lower = ref.match(/^>(.+)$/)
  if (lower) {
    const limit = parseNumber(lower[1])!
    return value > limit ? { mark: 'ok', label: 'Dentro da referência' } : { mark: 'baixo', label: 'Abaixo da referência' }
  }
  const range = ref.match(/^([\d.,]+)-([\d.,]+)$/)
  if (range) {
    const min = parseNumber(range[1])!
    const max = parseNumber(range[2])!
    if (value < min) return { mark: 'baixo', label: 'Abaixo da referência' }
    if (value > max) return { mark: 'alto', label: 'Acima da referência' }
    return { mark: 'ok', label: 'Dentro da referência' }
  }
  // "Conforme ciclo" e "VR lab" dependem do laudo.
  return null
}

/* ---------- Saúde da Mulher ---------- */

export interface WomanPanelRow {
  area: string
  severity: Severity
  result: string
  interpretation: string
  description?: string
  causes?: string
  conduct?: string
}

type Rec = Record<string, string | undefined>

const countYes = (record: Rec, keys: string[]) => keys.filter((key) => record[key] === 'Sim').length
const scores = (record: Rec, keys: string[]) =>
  keys.map((key) => parseNumber(record[key])).filter((value): value is number => value !== undefined)
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

const notEvaluated = { severity: 'none' as const, result: 'Não avaliado' }

function intensity(values: number[]) {
  if (values.length === 0) return notEvaluated
  const mean = average(values)
  if (mean >= 2) return { severity: 'critical' as const, result: 'Alta intensidade' }
  if (mean >= 1) return { severity: 'attention' as const, result: 'Intensidade moderada' }
  return { severity: 'good' as const, result: 'Baixa intensidade' }
}

/** Os textos de descrição, causas e conduta só existem no Excel para o resultado favorável. */
const whenGood = (severity: Severity, description: string, causes: string, conduct: string) =>
  severity === 'good' ? { description, causes, conduct } : {}

const sopSigns = ['resistencia', 'hirsutismo', 'acne', 'cabelo', 'ciclos', 'amenorreia'].map((k) => `mulher.sop.${k}`)
const endoSigns = ['pelvica', 'evacuatoria', 'urinaria', 'dispareunia'].map((k) => `mulher.endo.${k}`)
const tpmKeys = ['irritabilidade', 'ansiedade', 'tristeza', 'humor', 'mastalgia', 'retencao', 'inchaco', 'colica', 'fadiga'].map((k) => `mulher.tpm.${k}`)
const hormonalKeys = ['libido', 'ressecamento', 'cabelo', 'acne', 'pele', 'fadiga'].map((k) => `mulher.hormonal.${k}`)
const climKeys = ['fogachos', 'suor', 'insonia', 'humor', 'ressecamento', 'libido', 'peso'].map((k) => `mulher.clim.${k}`)

function sopRow(record: Rec): WomanPanelRow {
  const signs = countYes(record, sopSigns)
  let state: { severity: Severity; result: string } = notEvaluated
  if (record['mulher.sop.confirmado'] === 'Sim') state = { severity: 'critical', result: 'SOP confirmada' }
  else if (signs >= 5) state = { severity: 'high', result: 'Alta suspeita' }
  else if (signs >= 3) state = { severity: 'attention', result: 'Suspeita moderada' }
  else if (signs >= 1) state = { severity: 'good', result: 'Suspeita leve' }

  const row: WomanPanelRow = { area: 'SOP', interpretation: 'Compatibilidade com SOP', ...state }
  if (state.severity === 'none') return row
  const strong = state.severity === 'critical'
  return {
    ...row,
    description: strong || state.severity === 'high' ? 'Alta compatibilidade com SOP' : state.severity === 'attention' ? 'Compatibilidade moderada com SOP' : 'Baixa compatibilidade com SOP',
    causes: strong ? 'Alterações metabólicas e hormonais' : 'Possível resistência à insulina e hiperandrogenismo',
    conduct: strong ? 'Priorizar manejo metabólico e hormonal' : 'Priorizar melhora da sensibilidade à insulina',
  }
}

function fertilityRow(record: Rec): WomanPanelRow {
  const wants = record['mulher.fert.deseja']
  const trying = record['mulher.fert.tentando']
  const months = parseNumber(record['mulher.fert.meses'])
  let state: { severity: Severity; result: string } = notEvaluated
  if (record['mulher.gestAtual.gestante'] === 'Sim') state = { severity: 'good', result: 'Gestação em curso' }
  else if (wants || trying || months !== undefined) {
    if (wants === 'Não') state = { severity: 'good', result: 'Sem alertas relevantes' }
    else if (trying === 'Sim' && months !== undefined && months >= 12) state = { severity: 'critical', result: 'Merece investigação complementar' }
    else state = { severity: 'attention', result: 'Merece acompanhamento' }
  }
  return {
    area: 'Fertilidade',
    interpretation: 'Fertilidade',
    ...state,
    ...whenGood(state.severity, 'Sem sinais relevantes relacionados à fertilidade', 'Situação compatível com o esperado', 'Acompanhamento nutricional'),
  }
}

function endometriosisRow(record: Rec): WomanPanelRow {
  // No Excel os sintomas iam de 0 a 3, mas a fórmula contava "Sim". Nota 1 ou mais conta como sintoma presente.
  const present = scores(record, endoSigns).filter((value) => value >= 1).length
  let state: { severity: Severity; result: string } = notEvaluated
  if (record['mulher.endo.confirmado'] === 'Sim') state = { severity: 'critical', result: 'Confirmada' }
  else if (present >= 3) state = { severity: 'attention', result: 'Suspeita elevada' }
  else if (present >= 1) state = { severity: 'good', result: 'Suspeita leve' }
  return {
    area: 'Endometriose',
    interpretation: 'Sintomas compatíveis',
    ...state,
    ...whenGood(state.severity, 'Baixa intensidade de sintomas compatíveis com endometriose', 'Poucos sintomas relatados', 'Acompanhamento dos sintomas'),
  }
}

function climacteriumRow(record: Rec): WomanPanelRow {
  const total = sum(scores(record, climKeys))
  let state: { severity: Severity; result: string } = notEvaluated
  if (record['mulher.clim.menopausa'] === 'Sim') state = { severity: 'critical', result: 'Menopausa confirmada' }
  else if (total >= 15) state = { severity: 'high', result: 'Climatério avançado' }
  else if (total >= 8) state = { severity: 'attention', result: 'Possível climatério' }
  else if (total >= 1) state = { severity: 'good', result: 'Sintomas leves' }
  return {
    area: 'Climatério',
    interpretation: 'Sintomas climatéricos',
    ...state,
    ...whenGood(state.severity, 'Baixa intensidade de sintomas climatéricos', 'Alterações fisiológicas esperadas', 'Promoção da qualidade de vida'),
  }
}

export function womanPanel(record: Rec): WomanPanelRow[] {
  const tpm = intensity(scores(record, tpmKeys))
  const hormonal = intensity(scores(record, hormonalKeys))
  return [
    sopRow(record),
    fertilityRow(record),
    {
      area: 'TPM',
      interpretation: 'Sintomas relacionados à TPM',
      ...tpm,
      ...whenGood(tpm.severity, 'Baixa intensidade de sintomas relacionados à TPM', 'Sintomas discretos', 'Manter hábitos atuais'),
    },
    endometriosisRow(record),
    climacteriumRow(record),
    {
      area: 'Saúde hormonal',
      interpretation: 'Sintomas hormonais',
      ...hormonal,
      ...whenGood(hormonal.severity, 'Baixa intensidade de sintomas hormonais', 'Sem achados relevantes', 'Manutenção dos hábitos saudáveis'),
    },
  ]
}

/* ---------- Mapa Metabólico ---------- */

export function classifySystem(score: number) {
  if (score <= 5) return 'Baixo'
  if (score <= 10) return 'Moderado'
  if (score <= 15) return 'Elevado'
  return 'Muito elevado'
}

export function classifyOverall(score: number) {
  if (score <= 40) return 'Baixa carga sintomática'
  if (score <= 80) return 'Atenção'
  return 'Alta carga sintomática'
}

export function metabolicSummary(record: Rec) {
  const systems = metabolicSystems.map((system) => {
    const score = sum(scores(record, system.symptoms.map((symptom) => symptomKey(system.id, symptom))))
    return { id: system.id, title: system.title, score, classification: classifySystem(score) }
  })
  const total = sum(systems.map((system) => system.score))
  return { systems, total, classification: classifyOverall(total) }
}

/* ---------- Intestino e Hidratação ---------- */

export const bristolInfo: Record<number, { severity: Severity; result: string; description: string; causes: string; conduct: string }> = {
  1: { severity: 'critical', result: 'Constipação importante', description: 'Fezes em bolotas duras e separadas, indicando trânsito intestinal muito lento', causes: 'Baixa ingestão hídrica, baixa ingestão de fibras, sedentarismo ou constipação importante', conduct: 'Aumentar ingestão hídrica, fibras alimentares e estimular atividade física' },
  2: { severity: 'critical', result: 'Tendência à constipação', description: 'Fezes em formato de cilindro irregular e endurecido', causes: 'Hidratação insuficiente, ingestão inadequada de fibras ou retenção fecal', conduct: 'Reforçar hidratação e avaliar consumo de fibras' },
  3: { severity: 'attention', result: 'Leve ressecamento', description: 'Fezes em formato cilíndrico com rachaduras na superfície', causes: 'Leve lentificação do trânsito intestinal', conduct: 'Monitorar evolução e incentivar hábitos intestinais saudáveis' },
  4: { severity: 'good', result: 'Ideal', description: 'Fezes cilíndricas, lisas e macias, consideradas ideais', causes: 'Função intestinal adequada', conduct: 'Manter hábitos atuais' },
  5: { severity: 'attention', result: 'Trânsito acelerado leve', description: 'Pedaços macios com bordas bem definidas', causes: 'Aumento discreto da motilidade intestinal', conduct: 'Avaliar tolerância alimentar e monitorar sintomas' },
  6: { severity: 'critical', result: 'Diarreia moderada', description: 'Fezes moles e pastosas', causes: 'Intolerâncias alimentares, estresse, infecções ou alterações gastrointestinais', conduct: 'Investigar intolerâncias alimentares e reforçar hidratação' },
  7: { severity: 'critical', result: 'Diarreia importante', description: 'Fezes totalmente líquidas', causes: 'Diarreia aguda, infecção intestinal ou alteração gastrointestinal importante', conduct: 'Priorizar hidratação e investigar causa da diarreia' },
}

export const urineInfo: Record<number, { severity: Severity; result: string; description: string; causes: string; conduct: string }> = {
  1: { severity: 'good', result: 'Hidratação excelente', description: 'Urina transparente', causes: 'Hidratação adequada ou elevada', conduct: 'Manter padrão de hidratação' },
  2: { severity: 'good', result: 'Hidratação excelente', description: 'Urina amarelo muito claro', causes: 'Hidratação adequada ou elevada', conduct: 'Manter padrão de hidratação' },
  3: { severity: 'good', result: 'Hidratação adequada', description: 'Urina amarelo claro', causes: 'Hidratação adequada', conduct: 'Manter ingestão hídrica adequada' },
  4: { severity: 'attention', result: 'Atenção', description: 'Urina amarelo intenso', causes: 'Possível redução da ingestão hídrica', conduct: 'Estimular aumento da ingestão de líquidos' },
  5: { severity: 'attention', result: 'Baixa ingestão hídrica', description: 'Urina amarelo escuro', causes: 'Baixa ingestão hídrica', conduct: 'Reforçar estratégia de hidratação' },
  6: { severity: 'critical', result: 'Desidratação provável', description: 'Urina âmbar', causes: 'Desidratação provável', conduct: 'Aumentar ingestão hídrica e monitorar' },
  7: { severity: 'critical', result: 'Desidratação provável', description: 'Urina alaranjada', causes: 'Desidratação importante ou necessidade de investigação clínica', conduct: 'Avaliar sinais clínicos e reforçar hidratação' },
}

/** 35 ml por kg, como no Excel, mas usando o peso da própria linha. */
export function waterGoalLiters(weightKg: number | undefined) {
  return weightKg ? Math.round((weightKg * 35) / 10) / 100 : undefined
}

export function integratedReading(bristol: number | undefined, urine: number | undefined) {
  if (!bristol || !urine) return undefined
  if (bristol === 4 && urine <= 3) return 'Saúde intestinal e hidratação adequadas'
  if (bristol <= 2 && urine >= 6) return 'Possível constipação associada à baixa ingestão hídrica'
  if (bristol >= 6 && urine <= 3) return 'Trânsito acelerado com hidratação adequada'
  return 'Avaliar contexto clínico'
}

/* ---------- Antropometria ---------- */

export function bodyIndexes(measurement: Measurement, fallbackHeightCm?: number) {
  const { peso, altura, cinturaMinima, quadril } = measurement.values
  const height = altura ?? (fallbackHeightCm ? fallbackHeightCm / 100 : undefined)
  return {
    imc: peso && height ? Math.round((peso / height ** 2) * 10) / 10 : undefined,
    rcq: cinturaMinima && quadril ? Math.round((cinturaMinima / quadril) * 100) / 100 : undefined,
    rce: cinturaMinima && height ? Math.round((cinturaMinima / (height * 100)) * 100) / 100 : undefined,
  }
}
