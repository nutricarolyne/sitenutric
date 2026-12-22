import { describe, expect, it } from 'vitest'
import { defaultAgenda, freeSlots, gestationalAge, myWaterGoal, waterGoalFromText, waterOn } from './paciente'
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
    expect(waterOn([...logs, log('r', 'a', '2026-11-28', -200)], 'a', '2026-11-28')).toBe(500)
    expect(waterOn([...logs, log('r', 'a', '2026-11-28', -5000)], 'a', '2026-11-28')).toBe(0)
  })
  it('usa a meta mais recente que a paciente definiu, e 0 volta à recomendada', () => {
    const meta = (id: string, valor: number, quando: string): PatientLog => ({ id, patientId: 'a', kind: 'agua', date: '2026-11-28', data: { ml: 0, meta: valor }, createdAt: quando })
    expect(myWaterGoal([], 'a')).toBeUndefined()
    expect(myWaterGoal([meta('1', 2500, '2026-11-28T10:00:00Z'), meta('2', 3000, '2026-11-28T11:00:00Z')], 'a')).toBe(3000)
    expect(myWaterGoal([meta('1', 2500, '2026-11-28T10:00:00Z'), meta('2', 0, '2026-11-28T11:00:00Z')], 'a')).toBeUndefined()
  })
})


describe('horários livres', () => {
  const now = new Date(2026, 10, 30, 9, 0) // segunda, 30/11, 9h
  it('respeita a antecedência, os dias de atendimento e os ocupados', () => {
    const busy = [{ start: new Date(2026, 11, 1, 10, 0), end: new Date(2026, 11, 1, 11, 0) }]
    const slots = freeSlots({ ...defaultAgenda, daysAhead: 2 }, busy, now)
    const labels = slots.map((s) => `${s.getDate()} ${s.getHours()}h`)
    expect(labels).not.toContain('30 10h') // menos de 24 h
    expect(labels).toContain('1 9h')
    expect(labels).not.toContain('1 10h') // ocupado
    expect(labels).toContain('1 17h')
    expect(labels).not.toContain('1 18h') // a consulta passaria do fim do expediente
  })
  it('pula fim de semana e dias bloqueados', () => {
    const sexta = new Date(2026, 11, 3, 9, 0)
    const slots = freeSlots({ ...defaultAgenda, daysAhead: 4, blocked: ['2026-12-07'] }, [], sexta)
    expect(slots.some((s) => s.getDay() === 0 || s.getDay() === 6)).toBe(false)
    expect(slots.some((s) => s.getDate() === 7)).toBe(false)
  })
  it('fecha os feriados nacionais, a menos que ela abra', () => {
    const terca = new Date(2026, 11, 22, 9, 0)
    const fechado = freeSlots({ ...defaultAgenda, daysAhead: 4 }, [], terca)
    expect(fechado.some((s) => s.getDate() === 24)).toBe(true) // véspera não é feriado
    expect(fechado.some((s) => s.getDate() === 25)).toBe(false)
    const aberto = freeSlots({ ...defaultAgenda, daysAhead: 4, openOnHolidays: true }, [], terca)
    expect(aberto.some((s) => s.getDate() === 25)).toBe(true)
  })
})
