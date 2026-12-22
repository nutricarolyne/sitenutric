import { describe, expect, it } from 'vitest'
import { feriadoEm, feriadosNacionais, pascoa } from './feriados'

describe('feriados nacionais', () => {
  it('calcula a Páscoa', () => {
    expect(pascoa(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString())
    expect(pascoa(2027).toDateString()).toBe(new Date(2027, 2, 28).toDateString())
  })

  it('inclui os fixos e a Sexta-feira Santa', () => {
    const lista = feriadosNacionais(2027)
    expect(lista['2027-12-25']).toBe('Natal')
    expect(lista['2027-11-20']).toMatch(/Consciência Negra/)
    expect(lista['2027-03-26']).toBe('Sexta-feira Santa')
    expect(Object.keys(lista)).toHaveLength(10)
  })

  it('não trata véspera nem ponto facultativo como feriado', () => {
    expect(feriadoEm('2026-12-24')).toBeUndefined()
    expect(feriadoEm('2026-12-25')).toBe('Natal')
  })
})
