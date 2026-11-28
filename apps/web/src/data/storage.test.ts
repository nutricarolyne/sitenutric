import { describe, expect, it } from 'vitest'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'
import { normalizeState } from './storage'

describe('camada de dados', () => {
  it('sem nada salvo, começa com os dados de exemplo da nutricionista padrão', () => {
    const { state, dropped } = normalizeState(undefined)
    expect(dropped).toBe(0)
    expect(state.patients.length).toBeGreaterThan(0)
    expect(state.patients.every((patient) => patient.ownerId === DEFAULT_NUTRITIONIST_ID)).toBe(true)
  })

  it('descarta itens estragados e mantém o resto', () => {
    const { state, dropped } = normalizeState({
      patients: [{ id: 'p1', name: 'Ana' }, { id: 2, name: 'Sem id de texto' }, 'lixo', null],
      appointments: [{ id: 'a1', patientId: 'p1' }],
      plans: 'não é lista',
    })
    expect(state.patients.map((patient) => patient.id)).toEqual(['p1'])
    expect(state.appointments).toEqual([])
    expect(state.plans.length).toBeGreaterThan(0)
    expect(dropped).toBe(4)
  })

  it('completa campos que versões antigas não tinham', () => {
    const { state } = normalizeState({ patients: [{ id: 'p1', name: 'Ana' }] })
    const [patient] = state.patients
    expect(patient.ownerId).toBe(DEFAULT_NUTRITIONIST_ID)
    expect(patient.record).toEqual({})
    expect(patient.measurements).toEqual([])
  })

  it('mantém a dona quando ela já existe', () => {
    const { state } = normalizeState({ patients: [{ id: 'p1', name: 'Ana', ownerId: 'outra' }] })
    expect(state.patients[0].ownerId).toBe('outra')
  })

  it('ignora configurações antigas de várias nutricionistas', () => {
    const { state } = normalizeState({ settings: { nutritionistSignUp: true, approveNutritionists: true, defaultNutritionistId: 'outra' } })
    expect(Object.keys(state.settings).sort()).toEqual(['agenda', 'mealAnalysis', 'patientSignUp'])
  })

  it('volta ao padrão quando a configuração tem tipo errado', () => {
    const { state } = normalizeState({ settings: { patientSignUp: 'sim', mealAnalysis: false } })
    expect(state.settings.patientSignUp).toBe(true)
    expect(state.settings.mealAnalysis).toBe(false)
  })

  it('recoloca a conta de admin e completa o perfil das contas de exemplo', () => {
    const { state } = normalizeState({ accounts: [{ id: DEFAULT_NUTRITIONIST_ID, email: 'c@teste.local', password: 'x', role: 'nutricionista' }] })
    expect(state.accounts.some((account) => account.role === 'admin')).toBe(true)
    const carolyne = state.accounts.find((account) => account.id === DEFAULT_NUTRITIONIST_ID)
    expect(carolyne?.shortName).toBe('Carolyne')
    expect(carolyne?.email).toBe('c@teste.local')
  })
})
