// Valores de referência da Carolyne, copiados do prontuário em Excel.
export interface ExamDefinition {
  id: string
  name: string
  reference: string
}

const exam = (name: string, reference: string): ExamDefinition => ({
  id: name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-'),
  name,
  reference,
})

export const examGroups: { title: string; exams: ExamDefinition[] }[] = [
  {
    title: 'Hemograma',
    exams: [
      exam('Hemácias', '4,0-5,4'),
      exam('Hemoglobina', '12-16'),
      exam('Hematócrito', '36-46'),
      exam('VCM', '80-100'),
      exam('HCM', '27-33'),
      exam('CHCM', '32-36'),
      exam('RDW', '11-15'),
      exam('Leucócitos', '4.000-10.000'),
      exam('Plaquetas', '150.000-450.000'),
    ],
  },
  {
    title: 'Perfil glicêmico',
    exams: [
      exam('Glicemia Jejum', '<99'),
      exam('Hemoglobina Glicada', '<5,7'),
      exam('Insulina Jejum', '<10'),
      exam('HOMA-IR', '<2,0'),
      exam('HOMA-Beta', '>100'),
    ],
  },
  {
    title: 'Lipidograma',
    exams: [
      exam('Colesterol Total', '<200'),
      exam('HDL', '>50'),
      exam('LDL', '<100'),
      exam('VLDL', '<30'),
      exam('Triglicerídeos', '<150'),
      exam('Não-HDL', '<130'),
    ],
  },
  {
    title: 'Função tireoidiana',
    exams: [
      exam('TSH', '0,4-4,0'),
      exam('T4 Livre', '0,8-1,8'),
      exam('T3 Livre', '2,3-4,2'),
      exam('Anti-TPO', '<35'),
      exam('Anti-Tg', '<115'),
    ],
  },
  {
    title: 'Função hepática',
    exams: [
      exam('TGO', '<32'),
      exam('TGP', '<33'),
      exam('GGT', '<40'),
      exam('Fosfatase Alcalina', '30-120'),
      exam('Bilirrubina Total', '0,2-1,2'),
    ],
  },
  {
    title: 'Função renal',
    exams: [exam('Creatinina', '0,6-1,1'), exam('Ureia', '10-50'), exam('eTFG', '>90')],
  },
  {
    title: 'Ferro e estoques',
    exams: [
      exam('Ferro Sérico', '50-170'),
      exam('Ferritina', '>70'),
      exam('Transferrina', '200-360'),
      exam('Saturação Transferrina', '20-50%'),
    ],
  },
  {
    title: 'Vitaminas',
    exams: [
      exam('Vitamina A', '0,3-0,8'),
      exam('Vitamina B1', '70-180'),
      exam('Vitamina B2', '137-370'),
      exam('Vitamina B3', '0,5-8,0'),
      exam('Vitamina B5', '200-1800'),
      exam('Vitamina B6', '5-50'),
      exam('Vitamina B7', '30-100'),
      exam('Vitamina B9', '>5'),
      exam('Vitamina B12', '>500'),
      exam('Vitamina C', '0,4-2,0'),
      exam('Vitamina D', '>30'),
      exam('Vitamina E', '5-20'),
      exam('Vitamina K', '0,2-3,2'),
    ],
  },
  {
    title: 'Minerais',
    exams: [
      exam('Magnésio', '2,0-2,6'),
      exam('Zinco', '70-120'),
      exam('Selênio', '70-150'),
      exam('Cobre', '80-155'),
      exam('Cromo', '0,1-1,2'),
      exam('Iodo', '40-92'),
      exam('Manganês', '4-15'),
    ],
  },
  {
    title: 'Inflamação',
    exams: [exam('PCR-us', '<1,0'), exam('VHS', '<20'), exam('Homocisteína', '<10')],
  },
  {
    title: 'Hormônios femininos',
    exams: [
      exam('Estradiol', 'Conforme ciclo'),
      exam('Progesterona', 'Conforme ciclo'),
      exam('FSH', 'Conforme ciclo'),
      exam('LH', 'Conforme ciclo'),
      exam('Prolactina', '<25'),
      exam('Testosterona Total', 'VR lab'),
      exam('Testosterona Livre', 'VR lab'),
      exam('SHBG', 'VR lab'),
      exam('DHEA-S', 'VR lab'),
      exam('Androstenediona', 'VR lab'),
      exam('17-OH-Progesterona', 'VR lab'),
    ],
  },
  {
    title: 'Outros',
    exams: [exam('Cortisol', '5-25')],
  },
]
