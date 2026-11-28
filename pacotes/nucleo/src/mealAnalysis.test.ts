import { describe, expect, it } from 'vitest'
import { parseMealAnalysis, sumNutrients } from './mealAnalysis'

const item = (alimento: string, kcal: number) => ({ alimento, porcao: '1 porção', gramas: 100, kcal, proteinas_g: 10, carboidratos_g: 20, gorduras_g: 5, fibras_g: 2 })

describe('análise de prato', () => {
  it('soma os totais a partir dos itens', () => {
    const analysis = parseMealAnalysis({ itens: [item('Arroz', 130.04), item('Feijão', 76.05)], confianca: 'alta', observacoes: 'ok' }, 'modelo-x')
    expect(analysis?.totals).toEqual({ kcal: 206.1, proteinG: 20, carbsG: 40, fatG: 10, fiberG: 4 })
    expect(analysis?.items[0]).toMatchObject({ food: 'Arroz', portion: '1 porção', grams: 100 })
    expect(analysis?.model).toBe('modelo-x')
  })

  it('corrige números fora do esperado', () => {
    const analysis = parseMealAnalysis({ itens: [{ ...item('Bolo', -50), gramas: 'muito', gorduras_g: 99999 }], confianca: 'talvez', observacoes: 3 }, 'm')
    expect(analysis?.items[0]).toMatchObject({ kcal: 0, grams: 0, fatG: 500 })
    expect(analysis?.confidence).toBe('baixa')
    expect(analysis?.notes).toBe('')
  })

  it('recusa resposta sem lista de itens', () => {
    expect(parseMealAnalysis({ confianca: 'alta' }, 'm')).toBeNull()
    expect(parseMealAnalysis('texto solto', 'm')).toBeNull()
  })

  it('ignora itens sem nome', () => {
    const analysis = parseMealAnalysis({ itens: [{ kcal: 100 }, item('Ovo', 70)], confianca: 'media', observacoes: '' }, 'm')
    expect(analysis?.items.map((i) => i.food)).toEqual(['Ovo'])
  })

  it('soma lista vazia como zero', () => {
    expect(sumNutrients([])).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 })
  })
})
