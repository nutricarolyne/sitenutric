// Transforma as respostas do questionário pré-consulta numa ficha de paciente.
import { toDateInput } from './dates'
import { newId } from './ids'
import { gridKey, otherKey } from './metodologia/qpc'
import type { Patient } from './types'

const typeNumber = (value?: string) => {
  const match = value?.match(/\d+/)
  return match ? Number(match[0]) : undefined
}

function withOther(answers: Record<string, string>, id: string) {
  const other = answers[otherKey(id)]?.trim()
  return [answers[id], other].filter(Boolean).join(', ')
}

/** Mapa de cada resposta para o campo do prontuário. Corrige as colunas trocadas do Excel. */
const recordMap: Record<string, string> = {
  dificuldades: 'cadastro.queixa',
  doencas: 'anamnese.patologias',
  cirurgiaQual: 'anamnese.cirurgias',
  familiar: 'anamnese.familiar',
  medicamentos: 'anamnese.medicamentos',
  suplementos: 'anamnese.suplementos',
  alergias: 'anamnese.alergias',
  exercicio: 'anamnese.pratica',
  exercicioQual: 'anamnese.modalidade',
  comeFora: 'anamnese.comeFora',
  quemPrepara: 'anamnese.quemProduz',
  mastigacao: 'anamnese.comeRapido',
  horasSono: 'anamnese.horasSono',
  alteracaoSono: 'anamnese.alteracoesSono',
  alcool: 'anamnese.alcool',
  alcoolQual: 'anamnese.alcoolFrequencia',
  fumante: 'anamnese.tabagismo',
  fumanteTempo: 'anamnese.exTabagista',
  limitadores: 'anamnese.dificuldades',
  comoAjudar: 'anamnese.ajuda',
  gosta: 'inquerito.gosta',
  naoGosta: 'inquerito.naoGosta',
  ciclo: 'mulher.cicloRegular',
  comoConheceu: 'cadastro.comoConheceu',
  acompanhamentoAntes: 'cadastro.acompanhamentoAnterior',
  dificuldadesAntes: 'cadastro.dificuldadesAnteriores',
  esforco: 'intestino.esforco',
  frequenciaBanheiro: 'intestino.frequencia',
  intestinoObs: 'intestino.observacoes',
  agua: 'hidratacao.consumo',
}

const frequencyMap: Record<string, string> = {
  Pães: 'paes',
  'Leite e derivados': 'leite',
  Frutas: 'frutas',
  Verduras: 'verduras',
  Legumes: 'legumes',
  Doces: 'doces',
  Refrigerantes: 'refrigerantes',
  'Fast food': 'fastfood',
  Embutidos: 'embutidos',
  Arroz: 'arroz',
  Feijão: 'feijoes',
  Ovos: 'ovos',
  'Carne vermelha': 'carne',
  'Outras proteínas (frango, peixe, etc)': 'proteinas',
}

/** Transforma as respostas do questionário em uma paciente aguardando revisão. */
/** A ficha nova fica com a nutricionista dona do link de pré-cadastro. */
export function patientFromQpc(answers: Record<string, string>, ownerId: string, now = new Date()): Patient {
  const record: Record<string, string> = {}
  for (const [answerId, recordKey] of Object.entries(recordMap)) {
    const value = withOther(answers, answerId)
    if (value) record[recordKey] = value
  }
  for (const [row, key] of Object.entries(frequencyMap)) {
    const value = answers[gridKey('frequencia', row)]
    if (value) record[`inquerito.freq.${key}`] = value
  }
  if (answers.engravidar === 'Estou grávida') {
    record['mulher.gestAtual.gestante'] = 'Sim'
    if (answers.dum) record['mulher.gestAtual.dum'] = answers.dum
  } else if (answers.engravidar) {
    record['mulher.fert.deseja'] = answers.engravidar === 'Não' ? 'Não' : 'Sim'
    record['mulher.fert.tentando'] = answers.engravidar === 'Sim' ? 'Sim' : 'Não'
  }
  const fertility = answers[gridKey('fertilidade', 'Já realizou acompanhamento para fertilidade?')]
  const losses = answers[gridKey('fertilidade', 'Já teve perdas gestacionais?')]
  if (fertility) record['mulher.fert.tratamento'] = fertility
  if (losses) record['mulher.fert.perdas'] = losses

  const bristol = typeNumber(answers.bristol)
  const urine = typeNumber(answers.urina)

  return {
    id: newId('p'),
    ownerId,
    name: answers.nome?.trim() ?? '',
    status: 'pre-cadastro',
    origin: 'link',
    birthDate: answers.nascimento,
    cpf: answers.cpf,
    phone: answers.telefone,
    email: answers.email,
    address: answers.endereco,
    profession: answers.profissao,
    maritalStatus: withOther(answers, 'estadoCivil'),
    goal: answers.objetivo,
    answers,
    record,
    measurements: [],
    exams: [],
    bowel: bristol || urine ? [{ id: newId('i'), date: toDateInput(now), bristol, urine }] : [],
    payments: [],
  }
}
