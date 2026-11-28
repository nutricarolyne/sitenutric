import { describe, expect, it } from 'vitest'
import { gestationalAge, waterGoalFromText, waterOn } from './paciente'
import type { PatientLog } from './types'

describe('meta de água escrita no plano', () => {
  it('usa o menor valor da faixa em litros', () => {
    expect(waterGoalFromText('3,0 a 3,5 litros por dia')).toBe(3000)
    expect(waterGoalFromText('2,5 L')).toBe(2500)
  })
  it('aceita mililitros', () => {
    expect(waterGoalFromText('2000 ml por dia')).toBe(2000)
  })
  it('não inventa meta sem número ou com número fora do razoável', () => {
    expect(waterGoalFromText('beber água ao longo do dia')).toBeUndefined()
    expect(waterGoalFromText('3 garrafas')).toBeUndefined()
    expect(waterGoalFromText(undefined)).toBeUndefined()
  })
})

describe('idade gestacional pela DUM', () => {
  it('calcula semanas, dias e a data provável do parto (DUM + 280)', () => {
    expect(gestationalAge('2026-06-01', new Date(2026, 10, 28))).toEqual({ weeks: 25, days: 5, dueDate: '2027-03-08' })
  })
  it('recusa datas no futuro ou longe demais', () => {
    expect(gestationalAge('2026-12-10', new Date(2026, 10, 28))).toBeUndefined()
    expect(gestationalAge('2025-01-01', new Date(2026, 10, 28))).toBeUndefined()
  })
})

describe('água do dia', () => {
  it('soma só os registros da paciente naquele dia', () => {
    const log = (id: string, patientId: string, date: string, ml: number): PatientLog => ({ id, patientId, kind: 'agua', date, data: { ml }, createdAt: `${date}T10:00:00Z` })
    const logs = [log('1', 'a', '2026-11-28', 200), log('2', 'a', '2026-11-28', 500), log('3', 'a', '2026-11-27', 300), log('4', 'b', '2026-11-28', 900)]
    expect(waterOn(logs, 'a', '2026-11-28')).toBe(700)
  })
})
