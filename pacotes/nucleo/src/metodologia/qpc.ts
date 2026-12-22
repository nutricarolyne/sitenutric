// Questionário pré-consulta da Carolyne, com as mesmas perguntas do Google Formulários.
export type QpcQuestionType = 'text' | 'textarea' | 'date' | 'email' | 'tel' | 'radio' | 'checks' | 'scale10' | 'grid'

export interface QpcQuestion {
  id: string
  label: string
  type: QpcQuestionType
  required?: boolean
  options?: string[]
  /** Acrescenta a opção "Outro" com campo de texto. */
  other?: boolean
  rows?: string[]
  columns?: string[]
  image?: string
}

export interface QpcStep {
  title: string
  description?: string
  questions: QpcQuestion[]
}

export const qpcWelcome = [
  'Olá, tudo bem?',
  'Antes de tudo, eu quero te dizer uma coisa importante: você não está aqui por acaso. Decidir olhar com mais carinho pra sua saúde, sua alimentação e sua relação com o seu corpo já é um passo enorme — e eu fico muito feliz de poder fazer parte disso com você.',
  'Esse questionário é o nosso primeiro contato mais profundo. É através dele que eu começo a entender não só o que você come, mas quem você é, como é a sua rotina, suas dificuldades, seus sentimentos e tudo aquilo que influencia a sua alimentação no dia a dia.',
  'Não existem respostas certas ou erradas aqui. Quanto mais sincera você for, mais eu consigo te ajudar de forma leve, estratégica e totalmente personalizada — respeitando sua realidade, seus gostos e o seu momento de vida.',
  'Eu vou analisar tudo com muito cuidado pra que o nosso encontro seja realmente direcionado, acolhedor e transformador.',
  'Obrigada pela sua confiança. A gente vai construir isso juntas.',
]

const yesNo = ['Sim', 'Não']
const types = ['Tipo 1', 'Tipo 2', 'Tipo 3', 'Tipo 4', 'Tipo 5', 'Tipo 6', 'Tipo 7']

export const qpcSteps: QpcStep[] = [
  {
    title: 'Dados básicos',
    description: 'Vamos começar com algumas informações básicas importantes para o seu cadastro e organização do atendimento.',
    questions: [
      { id: 'nome', label: 'Nome completo', type: 'text', required: true },
      { id: 'cpf', label: 'CPF', type: 'text', required: true },
      { id: 'nascimento', label: 'Data de nascimento', type: 'date', required: true },
      { id: 'telefone', label: 'Telefone para contato com DDD', type: 'tel', required: true },
      { id: 'profissao', label: 'Qual a sua profissão?', type: 'text', required: true },
      { id: 'email', label: 'E-mail', type: 'email', required: true },
      { id: 'endereco', label: 'Informe o seu endereço residencial completo com CEP', type: 'textarea', required: true },
      { id: 'estadoCivil', label: 'Qual seu estado civil?', type: 'radio', required: true, options: ['Solteiro (a)', 'Casado (a)', 'Divorciado (a)', 'Viúvo (a)'], other: true },
      { id: 'comoConheceu', label: 'Como conheceu o meu trabalho?', type: 'radio', required: true, options: ['Indicação', 'Pesquisa do Google', 'Redes sociais (Instagram, Tiktok, Facebook)'], other: true },
    ],
  },
  {
    title: 'Seus objetivos',
    description: 'Agora quero entender melhor o que te trouxe até aqui, quais são suas dificuldades atuais e o que você espera conquistar ao longo do acompanhamento.',
    questions: [
      { id: 'objetivo', label: 'Qual o seu objetivo com acompanhamento nutricional?', type: 'textarea', required: true },
      { id: 'dificuldades', label: 'Qual ou quais as maiores dificuldades que você enfrenta hoje que te impedem de alcançar o seu objetivo?', type: 'textarea', required: true },
      { id: 'acompanhamentoAntes', label: 'Já realizou algum acompanhamento nutricional antes?', type: 'radio', required: true, options: yesNo },
      { id: 'dificuldadesAntes', label: 'Caso tenha respondido sim, quais foram as maiores dificuldades que você teve nesse acompanhamento anterior?', type: 'textarea' },
      { id: 'comoAjudar', label: 'Como você espera que eu possa te ajudar a atingir os seus objetivos?', type: 'textarea' },
      { id: 'limitadores', label: 'Em sua opinião, quais os principais limitadores (que dificultam ou impedem) a sua mudança no hábito alimentar?', type: 'textarea', required: true },
    ],
  },
  {
    title: 'Histórico de saúde',
    description: 'Algumas informações sobre sua saúde são essenciais para que eu consiga compreender melhor o funcionamento do seu organismo e construir estratégias mais seguras e individualizadas.',
    questions: [
      { id: 'doencas', label: 'Você tem algum distúrbio/doença diagnosticado? Se sim, cite os principais.', type: 'textarea', required: true },
      { id: 'alergias', label: 'Possui alguma alergia alimentar ou intolerância alimentar? Se sim, qual/quais?', type: 'textarea', required: true },
      { id: 'medicamentos', label: 'Faz uso de medicamentos? Se sim, qual/quais?', type: 'textarea', required: true },
      { id: 'suplementos', label: 'Faz uso de vitaminas, polivitamínicos e suplementos (whey protein, creatina, entre outros)?', type: 'textarea', required: true },
      { id: 'fumante', label: 'Você é fumante?', type: 'radio', required: true, options: ['Sim', 'Não', 'Ex-fumante'] },
      { id: 'fumanteTempo', label: 'Se sim ou ex-fumante, há quanto tempo?', type: 'text' },
      { id: 'alcool', label: 'Você consome bebida alcoólica?', type: 'radio', required: true, options: yesNo },
      { id: 'alcoolQual', label: 'Se sim, qual é a bebida mais frequente e a quantidade média que você consome?', type: 'text' },
      { id: 'cirurgia', label: 'Já realizou alguma cirurgia?', type: 'radio', options: yesNo },
      { id: 'cirurgiaQual', label: 'Se sim, qual?', type: 'text' },
      { id: 'familiar', label: 'Sobre o seu histórico familiar (pais, irmãos, avós e tios), apresentaram doenças como diabetes, AVC, hipertensão, câncer, colesterol alto?', type: 'textarea' },
    ],
  },
  {
    title: 'Sintomas',
    questions: [
      {
        id: 'sintomas',
        label: 'Avalie seus sintomas de saúde nos últimos 30 dias',
        type: 'grid',
        required: true,
        columns: ['Nunca tive', 'Ocasionalmente', 'Frequentemente'],
        rows: ['Dor de cabeça', 'Tontura', 'Sensação de desmaio', 'Olho lacrimejando', 'Bolsas/olheiras abaixo dos olhos', 'Visão borrada', 'Coceira no ouvido', 'Zumbido no ouvido', 'Nariz entupido', 'Sinusite/rinite', 'Tosse crônica', 'Dor de garganta/rouquidão', 'Aftas', 'Acne', 'Perda de cabelo', 'Suor excessivo', 'Feridas que coçam', 'Batimentos irregulares', 'Dores articulares', 'Dores musculares', 'Memória ruim', 'Artrite/artrose', 'Falta de ar', 'Dor no peito', 'Falta de concentração', 'Raiva, irritabilidade', 'Ansiedade, medo', 'Problema de aprendizagem'],
      },
    ],
  },
  {
    title: 'Hábito intestinal e urinário',
    description: 'A saúde intestinal e a hidratação têm um impacto enorme no metabolismo, energia, digestão e bem-estar geral.',
    questions: [
      { id: 'bristol', label: 'Baseado na imagem, marque a opção que mais se assemelha ao padrão das suas fezes', type: 'radio', required: true, options: types, image: '/escalas/bristol.png' },
      { id: 'esforco', label: 'Você precisa fazer esforço ao evacuar?', type: 'radio', required: true, options: yesNo },
      { id: 'intestinoObs', label: 'Caso aconteça com frequência alterações no funcionamento do seu intestino, como desconforto abdominal, gases, diarreia, constipação ou outras situações, fique à vontade para descrever.', type: 'textarea' },
      { id: 'frequenciaBanheiro', label: 'Assinale a frequência que vai ao banheiro', type: 'radio', required: true, options: ['Diariamente - 1 vez ao dia', 'Diariamente - Mais de 1 vez ao dia', 'Em dias alternados ou a cada 2 dias', 'Fica 3 dias ou mais sem evacuar'] },
      { id: 'urina', label: 'Baseado na imagem, marque a opção que mais se assemelha ao padrão da sua urina', type: 'radio', required: true, options: types, image: '/escalas/urina.png' },
    ],
  },
  {
    title: 'Saúde feminina',
    description: 'O funcionamento hormonal influencia diretamente sintomas, metabolismo, disposição, ciclo menstrual, fertilidade e relação com o corpo. Aqui quero entender melhor como está sua saúde feminina.',
    questions: [
      { id: 'ciclo', label: 'Como é seu ciclo menstrual?', type: 'radio', required: true, options: ['Regular - Menstrua a cada 28 ou 30 dias', 'Irregular - Intervalos muito diferentes entre um mês e outro', 'Não menstruo - Uso de anticoncepcional contínuo', 'Não menstruo - Menopausa ou histerectomia', 'Não menstruo - Estou grávida ou amamentando'] },
      { id: 'sintomasMenstruais', label: 'Durante o período menstrual você sente sintomas intensos como os descritos abaixo? Fique à vontade para marcar mais de um.', type: 'checks', required: true, options: ['Cólicas', 'Inchaço', 'Dor de cabeça', 'Irritabilidade', 'Fluxo intenso'], other: true },
      { id: 'sintomasHormonais', label: 'Você apresenta algum desses sintomas?', type: 'checks', required: true, options: ['Acne', 'Queda de cabelo', 'Oleosidade excessiva', 'Crescimento excessivo de pelos', 'Cansaço frequente', 'Baixa libido', 'Dificuldade para emagrecer', 'Inchaço', 'Desejo excessivo por doces'] },
      { id: 'engravidar', label: 'Está tentando engravidar?', type: 'radio', required: true, options: ['Sim', 'Não', 'Pretendo futuramente', 'Estou grávida'] },
      { id: 'dum', label: 'Se está grávida: data da sua última menstruação (se souber)', type: 'date' },
      { id: 'fertilidade', label: 'Se a resposta for sim, assinale abaixo', type: 'grid', columns: yesNo, rows: ['Já realizou acompanhamento para fertilidade?', 'Já teve perdas gestacionais?'] },
    ],
  },
  {
    title: 'Hábitos alimentares',
    description: 'Não existem respostas certas ou erradas aqui, combinado? Seja sincera, sem julgamentos!',
    questions: [
      { id: 'agua', label: 'Qual seu consumo de água diário?', type: 'radio', required: true, options: ['Média de 500ml', 'Média de 1L a 1,5L', 'Mais de 2L'] },
      { id: 'quemPrepara', label: 'Quem compra e prepara as refeições em sua casa?', type: 'radio', required: true, options: ['Eu mesmo compro e preparo', 'Apenas compro e outra pessoa prepara', 'Outra pessoa compra e prepara as refeições'] },
      { id: 'gosta', label: 'Quais alimentos/bebidas você mais gosta de consumir?', type: 'textarea', required: true },
      { id: 'naoGosta', label: 'Quais alimentos/bebidas você menos gosta de consumir?', type: 'textarea', required: true },
      { id: 'comeFora', label: 'Costuma sair para comer fora de casa com que frequência?', type: 'radio', required: true, options: ['Algumas vezes por mês', 'Toda semana', 'Uma vez a cada 2 ou 3 dias', 'Todos os dias'] },
      { id: 'mastigacao', label: 'Como você classifica sua mastigação?', type: 'radio', required: true, options: ['Normal', 'Costumo comer rápido', 'Costumo comer devagar'] },
      { id: 'pesoRecente', label: 'Teve ganho ou perda de peso recente?', type: 'textarea', required: true },
      { id: 'nota', label: 'Dê uma nota para sua alimentação e hábitos nos últimos meses', type: 'scale10', required: true },
      {
        id: 'frequencia',
        label: 'Assinale para cada alimento sua respectiva frequência de consumo',
        type: 'grid',
        required: true,
        columns: ['Não consumo', '1x por semana', '2-3x por semana', '4-5x por semana', 'Todos os dias'],
        rows: ['Pães', 'Leite e derivados', 'Frutas', 'Verduras', 'Legumes', 'Doces', 'Refrigerantes', 'Fast food', 'Embutidos', 'Arroz', 'Feijão', 'Ovos', 'Carne vermelha', 'Outras proteínas (frango, peixe, etc)'],
      },
    ],
  },
  {
    title: 'Sono e exercício físico',
    questions: [
      { id: 'horasSono', label: 'Quantas horas você dorme por dia?', type: 'radio', required: true, options: ['Mais que 9 horas', 'Entre 7 a 9 horas', 'Entre 6 e 7 horas', 'Menos que 6 horas'] },
      { id: 'alteracaoSono', label: 'Tem alguma alteração de sono?', type: 'checks', options: ['Apneia', 'Insônia', 'Sonambulismo'], other: true },
      { id: 'exercicio', label: 'Pratica algum tipo de exercício físico?', type: 'radio', required: true, options: yesNo },
      { id: 'exercicioQual', label: 'Se sim, informe qual o exercício, quanto tempo e qual frequência', type: 'textarea' },
    ],
  },
]

export const gridKey = (questionId: string, row: string) => `${questionId}.${row}`
export const otherKey = (questionId: string) => `${questionId}.outro`
