import { describe, expect, it } from 'vitest'
import { dumPeloUltrassom, faixaDeGanho, gestacaoHoje, iniciosDeCiclo, momentoDaPaciente, resumoDoCiclo, trimestre } from './gestacao'
import type { PatientLog } from './types'
import { patientFromQpc } from './qpc'

const log = (pregnant: boolean, lastPeriod?: string): PatientLog =>
  ({ id: 'l1', patientId: 'p1', kind: 'gestacao', date: '2026-12-01', createdAt: '2026-12-01T10:00:00Z', data: { pregnant, lastPeriod } }) as PatientLog

describe('gestação', () => {
  it('data pelo ultrassom tem preferência sobre a DUM', () => {
    expect(dumPeloUltrassom('2026-10-01', '8', '3')).toBe('2026-08-03')
    const m = momentoDaPaciente({ 'mulher.gestAtual.gestante': 'Sim', 'mulher.gestAtual.dum': '2026-08-01', 'mulher.gestAtual.usgData': '2026-10-01', 'mulher.gestAtual.usgSemanas': '8', 'mulher.gestAtual.usgDias': '3' })
    expect(m).toEqual({ tipo: 'gestante', dum: '2026-08-03', pelo: 'ultrassom' })
  })

  it('sem marcação no prontuário, vale o que a paciente disse no app', () => {
    expect(momentoDaPaciente({}, [log(true, '2026-07-01')], 'p1')).toEqual({ tipo: 'gestante', dum: '2026-07-01', pelo: 'dum' })
    // A nutricionista marcou que não está mais grávida: o prontuário vence.
    expect(momentoDaPaciente({ 'mulher.gestAtual.gestante': 'Não', 'mulher.fert.tentando': 'Sim' }, [log(true)], 'p1')).toEqual({ tipo: 'tentante' })
    expect(momentoDaPaciente({ 'mulher.pos.amamentando': 'Sim' })).toEqual({ tipo: 'amamentando' })
    expect(momentoDaPaciente({})).toBeUndefined()
  })

  it('trimestre e idade gestacional', () => {
    expect([trimestre(13), trimestre(14), trimestre(27), trimestre(28)]).toEqual([1, 2, 2, 3])
    expect(gestacaoHoje('2026-07-07', new Date('2026-12-22T12:00:00'))).toMatchObject({ weeks: 24, days: 0, trimestre: 2 })
  })

  it('faixa de ganho pelo IMC pré-gestacional', () => {
    expect(faixaDeGanho(17)).toMatchObject({ min: 9.7, max: 12.2 })
    expect(faixaDeGanho(22)).toMatchObject({ estado: 'Eutrofia', min: 8, max: 12 })
    expect(faixaDeGanho(27)).toMatchObject({ min: 7, max: 9 })
    expect(faixaDeGanho(31)).toMatchObject({ min: 5, max: 7.2 })
  })
})

describe('ciclo', () => {
  it('acha o primeiro dia de cada menstruação e a duração média', () => {
    const dias = ['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-30', '2026-10-01', '2026-10-29', '2026-12-20']
    const inicios = iniciosDeCiclo(dias)
    expect(inicios).toEqual(['2026-09-01', '2026-09-30', '2026-10-29', '2026-12-20'])
    // 29, 29 e 52 dias: os três entram (15 a 60).
    expect(resumoDoCiclo(inicios)).toMatchObject({ ultimoInicio: '2026-12-20', ultimaDuracao: 52, media: 37, ciclosContados: 3 })
    expect(resumoDoCiclo(['2026-09-01', '2026-12-01']).media).toBeUndefined()
  })
})

describe('questionário', () => {
  it('"Estou grávida" marca a gestação na ficha, com a DUM', () => {
    const p = patientFromQpc({ nome: 'Teste', engravidar: 'Estou grávida', dum: '2026-08-01' }, 'n1')
    expect(p.record['mulher.gestAtual.gestante']).toBe('Sim')
    expect(p.record['mulher.gestAtual.dum']).toBe('2026-08-01')
    expect(p.record['mulher.fert.tentando']).toBeUndefined()
    expect(momentoDaPaciente(p.record)).toMatchObject({ tipo: 'gestante', pelo: 'dum' })
  })
})
