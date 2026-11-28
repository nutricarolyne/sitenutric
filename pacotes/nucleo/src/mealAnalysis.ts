// Análise de foto de prato por IA: o pedido (instrução e formato da resposta) e a conferência do que volta.
// Os totais são somados aqui, a partir dos itens, e não copiados da IA.

import type { MealAnalysis, MealAnalysisItem, Nutrients } from './types'

export const MEAL_ANALYSIS_PROMPT = [
  'Você ajuda uma nutricionista a acompanhar pacientes. Analise a foto de uma refeição.',
  'Liste cada alimento visível. Para cada um, estime a porção em medida caseira e em gramas, e os valores de calorias (kcal), proteínas, carboidratos, gorduras e fibras em gramas, usando valores médios de referência para alimentos consumidos no Brasil.',
  'Responda em português do Brasil. Seja conservador nas porções e diga em observacoes o que não deu para ver bem (molhos, óleo, recheios).',
  'Se a foto não mostrar comida, devolva a lista vazia, confianca "baixa" e explique em observacoes.',
].join('\n')

const itemSchema = {
  type: 'object',
  properties: {
    alimento: { type: 'string' },
    porcao: { type: 'string', description: 'Medida caseira, por exemplo "4 colheres de sopa".' },
    gramas: { type: 'number' },
    kcal: { type: 'number' },
    proteinas_g: { type: 'number' },
    carboidratos_g: { type: 'number' },
    gorduras_g: { type: 'number' },
    fibras_g: { type: 'number' },
  },
  required: ['alimento', 'porcao', 'gramas', 'kcal', 'proteinas_g', 'carboidratos_g', 'gorduras_g', 'fibras_g'],
  additionalProperties: false,
}

/** Formato que a IA precisa seguir (Structured Outputs). */
export const MEAL_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    itens: { type: 'array', items: itemSchema },
    confianca: { type: 'string', enum: ['baixa', 'media', 'alta'] },
    observacoes: { type: 'string' },
  },
  required: ['itens', 'confianca', 'observacoes'],
  additionalProperties: false,
}

const NUTRIENTS: (keyof Nutrients)[] = ['kcal', 'proteinG', 'carbsG', 'fatG', 'fiberG']

/** Número da IA vira um valor seguro: nunca negativo, nunca absurdo, com uma casa decimal. */
function amount(value: unknown, max: number) {
  const number = typeof value === 'number' && Number.isFinite(value) ? value : 0
  return Math.round(Math.min(Math.max(number, 0), max) * 10) / 10
}

export function sumNutrients(items: Nutrients[]): Nutrients {
  const total: Nutrients = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }
  for (const item of items) for (const key of NUTRIENTS) total[key] = Math.round((total[key] + item[key]) * 10) / 10
  return total
}

/** Confere a resposta da IA e devolve a análise, ou null se ela não vier no formato combinado. */
export function parseMealAnalysis(raw: unknown, model: string, analyzedAt = new Date()): MealAnalysis | null {
  if (typeof raw !== 'object' || raw === null) return null
  const data = raw as Record<string, unknown>
  if (!Array.isArray(data.itens)) return null
  const items: MealAnalysisItem[] = data.itens
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && typeof item.alimento === 'string')
    .slice(0, 20)
    .map((item) => ({
      food: String(item.alimento).trim().slice(0, 80),
      portion: typeof item.porcao === 'string' ? item.porcao.trim().slice(0, 80) : '',
      grams: amount(item.gramas, 3000),
      kcal: amount(item.kcal, 5000),
      proteinG: amount(item.proteinas_g, 500),
      carbsG: amount(item.carboidratos_g, 1000),
      fatG: amount(item.gorduras_g, 500),
      fiberG: amount(item.fibras_g, 200),
    }))
  const confidence = data.confianca === 'alta' || data.confianca === 'media' ? data.confianca : 'baixa'
  return {
    items,
    totals: sumNutrients(items),
    confidence,
    notes: typeof data.observacoes === 'string' ? data.observacoes.trim().slice(0, 600) : '',
    model,
    analyzedAt: analyzedAt.toISOString(),
  }
}

export const confidenceLabels: Record<MealAnalysis['confidence'], string> = { baixa: 'Confiança baixa', media: 'Confiança média', alta: 'Confiança alta' }

export const mealOptions = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia', 'Outro momento']
