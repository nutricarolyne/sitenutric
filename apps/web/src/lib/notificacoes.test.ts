import { describe, expect, it } from 'vitest'
import { horariosDeAgua } from './notificacoes'

describe('lembrete de água', () => {
  const agora = new Date(2026, 10, 28, 12, 10)
  it('marca de intervalo em intervalo, só dentro do horário e a partir de agora', () => {
    const lista = horariosDeAgua({ ligado: true, intervalo: 120, inicio: '08:00', fim: '21:00' }, agora, 2)
    const horas = lista.map((d) => `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`)
    expect(horas.slice(0, 5)).toEqual(['28 14:00', '28 16:00', '28 18:00', '28 20:00', '29 8:00'])
    expect(lista).toHaveLength(4 + 7)
  })
  it('desligado ou com horário invertido não marca nada', () => {
    expect(horariosDeAgua({ ligado: false, intervalo: 60, inicio: '08:00', fim: '21:00' }, agora)).toEqual([])
    expect(horariosDeAgua({ ligado: true, intervalo: 60, inicio: '21:00', fim: '08:00' }, agora)).toEqual([])
  })
})
