import { describe, expect, it } from 'vitest'
import { ageDifferenceLabel, bioimpedanceResult } from './bioimpedance'

const measurement = (values: Record<string, number>) => ({ id: 'm', date: '2026-11-02', values })

describe('resultado da bioimpedância', () => {
  it('calcula a água em litros a partir do percentual e do peso', () => {
    expect(bioimpedanceResult(measurement({ peso: 80, agua: 50 })).waterLiters).toBe(40)
    expect(bioimpedanceResult(measurement({ agua: 50 })).waterLiters).toBeUndefined()
  })

  it.each([
    [9, 'Normal', 0],
    [10, 'Elevado', 1],
    [14, 'Elevado', 1],
    [15, 'Muito elevado', 2],
  ])('gordura visceral %i é %s', (level, label, bandIndex) => {
    expect(bioimpedanceResult(measurement({ visceral: level })).visceral).toEqual({ level, label, bandIndex })
  })

  it('compara a idade metabólica com a idade na data da avaliação', () => {
    const result = bioimpedanceResult(measurement({ idadeCorporal: 30 }), '1998-01-10')
    expect(result.metabolicAge).toEqual({ age: 30, realAge: 28, difference: 2 })
    expect(ageDifferenceLabel(2)).toBe('2 anos acima da idade real')
    expect(ageDifferenceLabel(-1)).toBe('1 ano abaixo da idade real')
    expect(ageDifferenceLabel(0)).toBe('Igual à idade real')
  })

  it('divide o peso e fecha 100%', () => {
    const shares = bioimpedanceResult(measurement({ peso: 100, musculo: 40, gordura: 30, ossea: 5 })).distribution!
    expect(shares.map((s) => [s.id, s.percent, s.kg])).toEqual([
      ['muscular', 40, 40],
      ['residual', 25, 25],
      ['osseo', 5, 5],
      ['adiposo', 30, 30],
    ])
  })

  it('não deixa o residual negativo nem divide sem os dados', () => {
    const shares = bioimpedanceResult(measurement({ peso: 80, musculo: 70, gordura: 40 })).distribution!
    expect(shares.find((s) => s.id === 'residual')?.percent).toBe(0)
    expect(bioimpedanceResult(measurement({ peso: 80, gordura: 30 })).distribution).toBeUndefined()
  })
})
