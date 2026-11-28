import { describe, expect, it } from 'vitest'
import { patientFromQpc } from './qpc'
import { classifyOverall, classifySystem, examStatus, integratedReading, metabolicSummary, parseNumber, waterGoalLiters, womanPanel } from './rules'

const row = (record: Record<string, string>, area: string) => womanPanel(record).find((r) => r.area === area)!

describe('exames corrigem as fórmulas erradas do Excel', () => {
  it.each([
    ['Hemoglobina glicada alterada', '<5,7', '6,5', 'alto'],
    ['Hemoglobina glicada normal', '<5,7', '5,2', 'ok'],
    ['Não-HDL alterado', '<130', '180', 'alto'],
    ['VLDL alterado', '<30', '50', 'alto'],
    ['Triglicerídeos normais', '<150', '120', 'ok'],
    ['HOMA-Beta normal', '>100', '120', 'ok'],
    ['HOMA-Beta baixo', '>100', '80', 'baixo'],
    ['Ferritina baixa', '>70', '40', 'baixo'],
    ['TSH acima', '0,4-4,0', '5,1', 'alto'],
    ['TSH abaixo', '0,4-4,0', '0,2', 'baixo'],
    ['TSH no limite', '0,4-4,0', '4,0', 'ok'],
    ['Leucócitos com milhar', '4.000-10.000', '6.500', 'ok'],
    ['Saturação com porcentagem', '20-50%', '60', 'alto'],
  ])('%s', (_name, reference, value, mark) => {
    expect(examStatus(reference, value)?.mark).toBe(mark)
  })

  it('não classifica o que depende do laudo ou está vazio', () => {
    expect(examStatus('Conforme ciclo', '10')).toBeNull()
    expect(examStatus('VR lab', '10')).toBeNull()
    expect(examStatus('<99', '')).toBeNull()
    expect(examStatus('<99', 'não coletado')).toBeNull()
  })
})

describe('parseNumber', () => {
  it('entende vírgula decimal, ponto decimal e milhar', () => {
    expect(parseNumber('5,7')).toBe(5.7)
    expect(parseNumber('5.7')).toBe(5.7)
    expect(parseNumber('150.000')).toBe(150000)
    expect(parseNumber('abc')).toBeUndefined()
  })
})

describe('Saúde da Mulher', () => {
  it('SOP segue a contagem de sinais', () => {
    expect(row({}, 'SOP').result).toBe('Não avaliado')
    expect(row({ 'mulher.sop.acne': 'Sim' }, 'SOP').result).toBe('Suspeita leve')
    expect(row({ 'mulher.sop.acne': 'Sim', 'mulher.sop.cabelo': 'Sim', 'mulher.sop.ciclos': 'Sim' }, 'SOP').result).toBe('Suspeita moderada')
    const high = row({ 'mulher.sop.resistencia': 'Sim', 'mulher.sop.hirsutismo': 'Sim', 'mulher.sop.acne': 'Sim', 'mulher.sop.cabelo': 'Sim', 'mulher.sop.ciclos': 'Sim' }, 'SOP')
    expect(high.result).toBe('Alta suspeita')
    expect(high.description).toBe('Alta compatibilidade com SOP')
    expect(row({ 'mulher.sop.confirmado': 'Sim' }, 'SOP').result).toBe('SOP confirmada')
  })

  it('endometriose agora detecta sintomas preenchidos de 0 a 3', () => {
    const three = { 'mulher.endo.pelvica': '2', 'mulher.endo.evacuatoria': '1', 'mulher.endo.urinaria': '3' }
    expect(row(three, 'Endometriose').result).toBe('Suspeita elevada')
    expect(row({ 'mulher.endo.pelvica': '1' }, 'Endometriose').result).toBe('Suspeita leve')
    expect(row({ 'mulher.endo.pelvica': '0' }, 'Endometriose').result).toBe('Não avaliado')
  })

  it('climatério conta fogachos e ganho de peso', () => {
    expect(row({ 'mulher.clim.fogachos': '3', 'mulher.clim.peso': '3', 'mulher.clim.suor': '2' }, 'Climatério').result).toBe('Possível climatério')
  })

  it('não mostra texto favorável em resultado desfavorável', () => {
    const fertility = row({ 'mulher.fert.deseja': 'Sim', 'mulher.fert.tentando': 'Sim', 'mulher.fert.meses': '14' }, 'Fertilidade')
    expect(fertility.result).toBe('Merece investigação complementar')
    expect(fertility.description).toBeUndefined()
    expect(row({ 'mulher.fert.deseja': 'Não' }, 'Fertilidade').description).toBe('Sem sinais relevantes relacionados à fertilidade')
  })

  it('TPM usa a média', () => {
    expect(row({ 'mulher.tpm.colica': '3', 'mulher.tpm.fadiga': '1' }, 'TPM').result).toBe('Alta intensidade')
    expect(row({ 'mulher.tpm.colica': '1' }, 'TPM').result).toBe('Intensidade moderada')
    expect(row({ 'mulher.tpm.colica': '0' }, 'TPM').result).toBe('Baixa intensidade')
  })
})

describe('Mapa Metabólico', () => {
  it('respeita as faixas', () => {
    expect([5, 6, 10, 11, 15, 16].map(classifySystem)).toEqual(['Baixo', 'Moderado', 'Moderado', 'Elevado', 'Elevado', 'Muito elevado'])
    expect([40, 41, 80, 81].map(classifyOverall)).toEqual(['Baixa carga sintomática', 'Atenção', 'Atenção', 'Alta carga sintomática'])
  })

  it('inclui ciclo irregular no sistema hormonal', () => {
    const summary = metabolicSummary({ 'mapa.hormonal.Ciclo irregular': '4', 'mapa.olhos.Coceira': '2' })
    expect(summary.systems.find((s) => s.id === 'hormonal')?.score).toBe(4)
    expect(summary.total).toBe(6)
  })
})

describe('Intestino e hidratação', () => {
  it('calcula a água pelo peso da própria linha', () => {
    expect(waterGoalLiters(72)).toBe(2.52)
    expect(waterGoalLiters(undefined)).toBeUndefined()
  })

  it('interpreta só com as duas escalas', () => {
    expect(integratedReading(4, 2)).toBe('Saúde intestinal e hidratação adequadas')
    expect(integratedReading(1, 6)).toBe('Possível constipação associada à baixa ingestão hídrica')
    expect(integratedReading(7, 1)).toBe('Trânsito acelerado com hidratação adequada')
    expect(integratedReading(3, 5)).toBe('Avaliar contexto clínico')
    expect(integratedReading(4, undefined)).toBeUndefined()
  })
})

describe('Questionário', () => {
  it('leva cada resposta ao campo certo', () => {
    const patient = patientFromQpc({
      nome: ' Maria Teste ',
      objetivo: 'Emagrecer',
      comoAjudar: 'Quero ajuda na rotina',
      limitadores: 'Falta de tempo',
      quemPrepara: 'Eu mesmo compro e preparo',
      comeFora: 'Toda semana',
      exercicio: 'Sim',
      exercicioQual: 'Pilates, 2x por semana',
      alteracaoSono: 'Insônia',
      bristol: 'Tipo 4',
      urina: 'Tipo 3',
      esforco: 'Não',
      frequenciaBanheiro: 'Em dias alternados ou a cada 2 dias',
      agua: 'Média de 500ml',
      engravidar: 'Pretendo futuramente',
      'frequencia.Doces': 'Todos os dias',
      'fertilidade.Já teve perdas gestacionais?': 'Não',
    }, 'nutri-1')
    expect(patient.ownerId).toBe('nutri-1')
    expect(patient.name).toBe('Maria Teste')
    expect(patient.status).toBe('pre-cadastro')
    expect(patient.record['anamnese.ajuda']).toBe('Quero ajuda na rotina')
    expect(patient.record['anamnese.dificuldades']).toBe('Falta de tempo')
    expect(patient.record['anamnese.quemProduz']).toBe('Eu mesmo compro e preparo')
    expect(patient.record['anamnese.comeFora']).toBe('Toda semana')
    expect(patient.record['anamnese.pratica']).toBe('Sim')
    expect(patient.record['anamnese.modalidade']).toBe('Pilates, 2x por semana')
    expect(patient.record['anamnese.alteracoesSono']).toBe('Insônia')
    expect(patient.record['inquerito.freq.doces']).toBe('Todos os dias')
    expect(patient.record['mulher.fert.deseja']).toBe('Sim')
    expect(patient.record['mulher.fert.tentando']).toBe('Não')
    expect(patient.record['mulher.fert.perdas']).toBe('Não')
    expect(patient.bowel[0]).toMatchObject({ bristol: 4, urine: 3 })
    expect(patient.record['intestino.esforco']).toBe('Não')
    expect(patient.record['intestino.frequencia']).toBe('Em dias alternados ou a cada 2 dias')
    expect(patient.record['hidratacao.consumo']).toBe('Média de 500ml')
  })
})
