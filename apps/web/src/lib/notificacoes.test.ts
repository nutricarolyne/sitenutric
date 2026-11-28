import { describe, expect, it } from 'vitest'
import { horariosValidos } from './notificacoes'

describe('lembrete de água', () => {
  it('fica só com horários válidos, sem repetir, em ordem', () => {
    const lista = horariosValidos({
      ligado: true,
      horarios: [
        { hora: '15:00', ml: 300 },
        { hora: '09:00', ml: 200 },
        { hora: '15:00', ml: 500 },
        { hora: '', ml: 300 },
        { hora: '20:00', ml: 10 },
      ],
    })
    expect(lista).toEqual([
      { hora: '09:00', ml: 200 },
      { hora: '15:00', ml: 300 },
    ])
  })
})
