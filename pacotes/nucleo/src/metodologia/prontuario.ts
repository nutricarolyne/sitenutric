// Campos das abas do prontuário, na mesma ordem do Excel da Carolyne.
export type RecordFieldType = 'text' | 'textarea' | 'simNao' | 'escala03' | 'numero' | 'data'

export interface RecordField {
  key: string
  label: string
  type?: RecordFieldType
  options?: string[]
}

export interface RecordSection {
  title: string
  fields: RecordField[]
}

export const cadastroSections: RecordSection[] = [
  {
    title: 'Consulta',
    fields: [
      { key: 'cadastro.primeiraConsulta', label: 'Data da primeira consulta', type: 'data' },
      { key: 'cadastro.objetivosSecundarios', label: 'Objetivos secundários', type: 'textarea' },
      { key: 'cadastro.queixa', label: 'Principal queixa', type: 'textarea' },
      { key: 'cadastro.observacoes', label: 'Observações gerais', type: 'textarea' },
    ],
  },
]

export const anamneseSections: RecordSection[] = [
  {
    title: 'Histórico de saúde',
    fields: [
      { key: 'anamnese.patologias', label: 'Patologias', type: 'textarea' },
      { key: 'anamnese.cirurgias', label: 'Cirurgias', type: 'textarea' },
      { key: 'anamnese.familiar', label: 'Histórico familiar', type: 'textarea' },
      { key: 'anamnese.medicamentos', label: 'Medicamentos em uso', type: 'textarea' },
      { key: 'anamnese.suplementos', label: 'Suplementos em uso', type: 'textarea' },
      { key: 'anamnese.alergias', label: 'Alergias alimentares', type: 'textarea' },
      { key: 'anamnese.intolerancias', label: 'Intolerâncias alimentares', type: 'textarea' },
      { key: 'anamnese.profissionais', label: 'Profissionais que acompanha' },
      { key: 'anamnese.examesRecentes', label: 'Exames recentes disponíveis?', type: 'simNao' },
    ],
  },
  {
    title: 'Atividade física',
    fields: [
      { key: 'anamnese.pratica', label: 'Pratica atividade física?', type: 'simNao' },
      { key: 'anamnese.modalidade', label: 'Modalidade' },
      { key: 'anamnese.frequenciaSemanal', label: 'Frequência semanal' },
      { key: 'anamnese.tempoSessao', label: 'Tempo por sessão' },
      { key: 'anamnese.haQuantoTempo', label: 'Há quanto tempo pratica?' },
    ],
  },
  {
    title: 'Hábitos alimentares',
    fields: [
      { key: 'anamnese.acucar', label: 'Usa açúcar ou adoçante?' },
      { key: 'anamnese.comeRapido', label: 'Come rápido?' },
      { key: 'anamnese.familia', label: 'Faz refeições em família?' },
      { key: 'anamnese.pulaRefeicoes', label: 'Pula refeições?' },
      { key: 'anamnese.comeFora', label: 'Come fora de casa?' },
      { key: 'anamnese.quemProduz', label: 'Quem produz as refeições?' },
    ],
  },
  {
    title: 'Sono',
    fields: [
      { key: 'anamnese.horasSono', label: 'Horas de sono' },
      { key: 'anamnese.horaDorme', label: 'Horário que dorme' },
      { key: 'anamnese.horaAcorda', label: 'Horário que acorda' },
      { key: 'anamnese.qualidadeSono', label: 'Qualidade do sono' },
      { key: 'anamnese.alteracoesSono', label: 'Alterações de sono' },
      { key: 'anamnese.despertares', label: 'Despertares noturnos' },
      { key: 'anamnese.acordaDescansada', label: 'Acorda descansada?' },
    ],
  },
  {
    title: 'Estilo de vida',
    fields: [
      { key: 'anamnese.alcool', label: 'Consumo de álcool' },
      { key: 'anamnese.alcoolFrequencia', label: 'Frequência' },
      { key: 'anamnese.tabagismo', label: 'Tabagismo' },
      { key: 'anamnese.exTabagista', label: 'Ex-tabagista?' },
      { key: 'anamnese.substancias', label: 'Uso de outras substâncias' },
    ],
  },
  {
    title: 'Comportamento alimentar',
    fields: [
      { key: 'anamnese.compulsao', label: 'Compulsão alimentar' },
      { key: 'anamnese.beliscos', label: 'Beliscos frequentes' },
      { key: 'anamnese.emocional', label: 'Come por ansiedade/estresse/tédio' },
      { key: 'anamnese.culpa', label: 'Sente culpa ao comer?' },
      { key: 'anamnese.dietasRestritivas', label: 'Dietas restritivas prévias' },
      { key: 'anamnese.dificuldades', label: 'Dificuldades para mudar hábitos hoje', type: 'textarea' },
      { key: 'anamnese.motivacao', label: 'Motivação para mudança (0-10)', type: 'numero' },
      { key: 'anamnese.ajuda', label: 'Como posso ajudar a paciente?', type: 'textarea' },
    ],
  },
  {
    title: 'Observações gerais',
    fields: [{ key: 'anamnese.observacoes', label: 'Observações', type: 'textarea' }],
  },
]

const scale = (key: string, label: string): RecordField => ({ key, label, type: 'escala03' })
const yesNo = (key: string, label: string): RecordField => ({ key, label, type: 'simNao' })

export const mulherSections: RecordSection[] = [
  {
    title: 'Ciclo menstrual',
    fields: [
      { key: 'mulher.menarca', label: 'Primeira menstruação' },
      { key: 'mulher.cicloRegular', label: 'Ciclo regular?' },
      { key: 'mulher.duracaoCiclo', label: 'Duração do ciclo' },
      { key: 'mulher.duracaoFluxo', label: 'Duração do fluxo' },
      { key: 'mulher.intensidadeFluxo', label: 'Intensidade do fluxo' },
      { key: 'mulher.dum', label: 'DUM', type: 'data' },
      { key: 'mulher.contraceptivo', label: 'Método contraceptivo' },
      { key: 'mulher.historicoAnticoncepcional', label: 'Histórico anticoncepcional', type: 'textarea' },
    ],
  },
  {
    title: 'Saúde hormonal',
    fields: [
      scale('mulher.hormonal.libido', 'Baixa libido'),
      scale('mulher.hormonal.ressecamento', 'Ressecamento vaginal'),
      scale('mulher.hormonal.cabelo', 'Queda de cabelo'),
      scale('mulher.hormonal.acne', 'Acne hormonal'),
      scale('mulher.hormonal.pele', 'Escurecimento da pele'),
      scale('mulher.hormonal.fadiga', 'Fadiga'),
      { key: 'mulher.hormonal.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'TPM',
    fields: [
      scale('mulher.tpm.irritabilidade', 'Irritabilidade'),
      scale('mulher.tpm.ansiedade', 'Ansiedade'),
      scale('mulher.tpm.tristeza', 'Tristeza'),
      scale('mulher.tpm.humor', 'Alterações de humor'),
      scale('mulher.tpm.mastalgia', 'Mastalgia'),
      scale('mulher.tpm.retencao', 'Retenção hídrica'),
      scale('mulher.tpm.inchaco', 'Inchaço abdominal'),
      scale('mulher.tpm.colica', 'Cólica'),
      scale('mulher.tpm.fadiga', 'Fadiga'),
    ],
  },
  {
    title: 'SOP',
    fields: [
      yesNo('mulher.sop.confirmado', 'Diagnóstico confirmado'),
      { key: 'mulher.sop.ano', label: 'Ano do diagnóstico' },
      yesNo('mulher.sop.resistencia', 'Resistência à insulina'),
      yesNo('mulher.sop.hirsutismo', 'Hirsutismo'),
      yesNo('mulher.sop.acne', 'Acne'),
      yesNo('mulher.sop.cabelo', 'Queda de cabelo'),
      yesNo('mulher.sop.ciclos', 'Ciclos irregulares'),
      yesNo('mulher.sop.amenorreia', 'Amenorreia'),
      yesNo('mulher.sop.us', 'US compatível'),
      { key: 'mulher.sop.tratamento', label: 'Tratamento atual' },
      { key: 'mulher.sop.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'Endometriose',
    fields: [
      yesNo('mulher.endo.confirmado', 'Diagnóstico confirmado'),
      { key: 'mulher.endo.ano', label: 'Ano do diagnóstico' },
      { key: 'mulher.endo.grau', label: 'Grau' },
      { key: 'mulher.endo.localizacao', label: 'Localização' },
      scale('mulher.endo.pelvica', 'Dor pélvica'),
      scale('mulher.endo.evacuatoria', 'Dor evacuatória'),
      scale('mulher.endo.urinaria', 'Dor urinária'),
      scale('mulher.endo.dispareunia', 'Dispareunia'),
      { key: 'mulher.endo.tratamento', label: 'Tratamento atual' },
      { key: 'mulher.endo.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'Fertilidade',
    fields: [
      yesNo('mulher.fert.deseja', 'Deseja engravidar'),
      yesNo('mulher.fert.tentando', 'Tentando engravidar'),
      { key: 'mulher.fert.meses', label: 'Há quanto tempo (meses)', type: 'numero' },
      { key: 'mulher.fert.ciclo', label: 'Ciclo menstrual', options: ['Regular', 'Irregular', 'Sem menstruar'] },
      { key: 'mulher.fert.duracao', label: 'Duração média do ciclo (dias)', type: 'numero' },
      { key: 'mulher.fert.ovulacao', label: 'Como acompanha a ovulação' },
      yesNo('mulher.fert.acidoFolico', 'Já toma ácido fólico'),
      { key: 'mulher.fert.parceiro', label: 'Parceria em acompanhamento' },
      { key: 'mulher.fert.tratamento', label: 'Tratamento de fertilidade' },
      { key: 'mulher.fert.infertilidade', label: 'Histórico de infertilidade' },
      { key: 'mulher.fert.perdas', label: 'Perdas gestacionais' },
      { key: 'mulher.fert.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    // Datação: o ultrassom (de preferência o do 1º trimestre) vale mais que a DUM, quando houver.
    title: 'Gestação atual',
    fields: [
      yesNo('mulher.gestAtual.gestante', 'Está grávida atualmente'),
      { key: 'mulher.gestAtual.dum', label: 'Data da última menstruação (DUM)', type: 'data' },
      { key: 'mulher.gestAtual.usgData', label: 'Data do 1º ultrassom', type: 'data' },
      { key: 'mulher.gestAtual.usgSemanas', label: 'Semanas no ultrassom', type: 'numero' },
      { key: 'mulher.gestAtual.usgDias', label: 'Dias no ultrassom', type: 'numero' },
      { key: 'mulher.gestAtual.pesoPre', label: 'Peso pré-gestacional (kg)', type: 'numero' },
      { key: 'mulher.gestAtual.risco', label: 'Risco do pré-natal', options: ['Habitual', 'Alto risco'] },
      { key: 'mulher.gestAtual.preNatal', label: 'Obstetra ou local do pré-natal' },
      yesNo('mulher.gestAtual.diabetes', 'Diabetes gestacional'),
      yesNo('mulher.gestAtual.hipertensao', 'Hipertensão ou pré-eclâmpsia'),
      yesNo('mulher.gestAtual.anemia', 'Anemia'),
      scale('mulher.gestAtual.nauseas', 'Náuseas e vômitos'),
      scale('mulher.gestAtual.azia', 'Azia'),
      scale('mulher.gestAtual.constipacao', 'Prisão de ventre'),
      scale('mulher.gestAtual.inchaco', 'Inchaço'),
      { key: 'mulher.gestAtual.aversoes', label: 'Aversões e desejos alimentares', type: 'textarea' },
      { key: 'mulher.gestAtual.suplementos', label: 'Suplementos prescritos (ácido fólico, ferro, outros)', type: 'textarea' },
      { key: 'mulher.gestAtual.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'Pós-parto e amamentação',
    fields: [
      { key: 'mulher.pos.parto', label: 'Data do parto', type: 'data' },
      yesNo('mulher.pos.amamentando', 'Amamentando'),
      { key: 'mulher.pos.aleitamento', label: 'Aleitamento', options: ['Exclusivo', 'Misto'] },
      { key: 'mulher.pos.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'Histórico obstétrico',
    fields: [
      { key: 'mulher.gest.gestacoes', label: 'Nº de gestações', type: 'numero' },
      { key: 'mulher.gest.partos', label: 'Nº de partos', type: 'numero' },
      { key: 'mulher.gest.abortos', label: 'Nº de abortos', type: 'numero' },
      { key: 'mulher.gest.via', label: 'Via de parto' },
      { key: 'mulher.gest.complicacoes', label: 'Complicações' },
      { key: 'mulher.gest.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
  {
    title: 'Climatério e menopausa',
    fields: [
      yesNo('mulher.clim.menopausa', 'Menopausa'),
      { key: 'mulher.clim.idade', label: 'Idade de início', type: 'numero' },
      scale('mulher.clim.fogachos', 'Fogachos'),
      scale('mulher.clim.suor', 'Suor noturno'),
      scale('mulher.clim.insonia', 'Insônia'),
      scale('mulher.clim.humor', 'Alterações de humor'),
      scale('mulher.clim.ressecamento', 'Ressecamento vaginal'),
      scale('mulher.clim.libido', 'Baixa libido'),
      scale('mulher.clim.peso', 'Ganho de peso'),
      { key: 'mulher.clim.observacoes', label: 'Observações', type: 'textarea' },
    ],
  },
]

const frequencyOptions = ['Não consumo', '1x por semana', '2-3x por semana', '4-5x por semana', 'Todos os dias']
const frequency = (key: string, label: string): RecordField => ({ key, label, options: frequencyOptions })

export const inqueritoSections: RecordSection[] = [
  {
    title: 'Preferências alimentares',
    fields: [
      { key: 'inquerito.gosta', label: 'Alimentos que gosta', type: 'textarea' },
      { key: 'inquerito.naoGosta', label: 'Alimentos que não gosta', type: 'textarea' },
      { key: 'inquerito.naoConsome', label: 'Alimentos que não consome por escolha', type: 'textarea' },
    ],
  },
  {
    title: 'Frequência alimentar',
    fields: [
      frequency('inquerito.freq.frutas', 'Frutas'),
      frequency('inquerito.freq.verduras', 'Verduras'),
      frequency('inquerito.freq.legumes', 'Legumes'),
      frequency('inquerito.freq.feijoes', 'Feijões'),
      frequency('inquerito.freq.arroz', 'Arroz'),
      frequency('inquerito.freq.paes', 'Pães'),
      frequency('inquerito.freq.leite', 'Leite e derivados'),
      frequency('inquerito.freq.carne', 'Carne vermelha'),
      frequency('inquerito.freq.proteinas', 'Outras proteínas (frango, peixe, etc.)'),
      frequency('inquerito.freq.ovos', 'Ovos'),
      frequency('inquerito.freq.doces', 'Doces'),
      frequency('inquerito.freq.refrigerantes', 'Refrigerantes'),
      frequency('inquerito.freq.embutidos', 'Embutidos'),
      frequency('inquerito.freq.fastfood', 'Fast-food'),
    ],
  },
  {
    title: 'Relação com a comida',
    fields: [
      { key: 'inquerito.rel.fome', label: 'Come por fome' },
      { key: 'inquerito.rel.ansiedade', label: 'Come por ansiedade' },
      { key: 'inquerito.rel.tristeza', label: 'Come por tristeza' },
      { key: 'inquerito.rel.estresse', label: 'Come por estresse' },
      { key: 'inquerito.rel.tedio', label: 'Come por tédio' },
      { key: 'inquerito.rel.escondido', label: 'Come escondido' },
      { key: 'inquerito.rel.controle', label: 'Perde o controle ao comer' },
    ],
  },
  {
    title: 'Comportamento nas refeições',
    fields: [{ key: 'inquerito.comportamento', label: 'Comportamento', type: 'textarea' }],
  },
  {
    title: 'Oportunidades identificadas',
    fields: [{ key: 'inquerito.oportunidades', label: 'Oportunidades', type: 'textarea' }],
  },
  {
    title: 'Recordatório de 24 horas',
    fields: [
      { key: 'inquerito.r24.cafe', label: 'Café da manhã', type: 'textarea' },
      { key: 'inquerito.r24.lancheManha', label: 'Lanche da manhã', type: 'textarea' },
      { key: 'inquerito.r24.almoco', label: 'Almoço', type: 'textarea' },
      { key: 'inquerito.r24.lancheTarde', label: 'Lanche da tarde', type: 'textarea' },
      { key: 'inquerito.r24.jantar', label: 'Jantar', type: 'textarea' },
      { key: 'inquerito.r24.ceia', label: 'Ceia', type: 'textarea' },
    ],
  },
]
