import { asset } from '../lib/asset'
// Textos da página principal. Ver as pendências em notas/produto/pagina-principal.md.

export const contact = {
  phone: '(31) 97131-0562',
  email: 'carolynepereira.consultorio@gmail.com',
  instagram: 'nutricarolynepereira',
  whatsappMessage: 'Olá, Carolyne! Vim pelo seu site e gostaria de agendar uma consulta.',
  reviewsUrl: 'https://share.google/bNhXIrS1CkZg33YBh',
}

export const tagline = 'Nutrição feminina com acolhimento, estratégia e leveza.'
/** Trecho da frase que aparece em itálico no título da página. */
export const taglineHighlight = 'acolhimento'

export const about = {
  paragraphs: [
    'Sou nutricionista clínica, com atuação voltada à saúde da mulher.',
    'Meu trabalho vai além do que está no prato: busco entender quem você é, como é a sua rotina, suas dificuldades, seus sentimentos e tudo aquilo que influencia a sua alimentação no dia a dia.',
    'Assim construímos juntas um acompanhamento leve, estratégico e personalizado, respeitando a sua realidade, os seus gostos e o seu momento de vida.',
  ],
  quote: 'A flor que desabrocha na adversidade é a mais rara e bela de todas.',
}

export const specialties = [
  { title: 'Saúde da mulher', description: 'Ciclo menstrual, TPM, saúde hormonal e climatério.' },
  { title: 'Emagrecimento', description: 'Estratégia alimentar possível de manter, sem perder de vista a sua saúde e a sua rotina.' },
  { title: 'Fertilidade', description: 'Acompanhamento nutricional para quem está tentando engravidar ou pretende engravidar.' },
  { title: 'Endometriose', description: 'Cuidado nutricional alinhado aos seus sintomas e ao seu tratamento.' },
  { title: 'SOMP/SOP', description: 'Alimentação voltada à sensibilidade à insulina e ao equilíbrio metabólico e hormonal.' },
]

export const careSteps = [
  { title: 'Agendamento', description: 'Você fala comigo pelo WhatsApp e escolhemos o melhor horário.' },
  { title: 'Antes da consulta', description: 'Você responde ao questionário pré-consulta e envia os seus exames mais recentes, para o nosso encontro ser realmente direcionado.' },
  { title: 'Consulta', description: 'Conversamos sobre o seu histórico e a sua rotina, analisamos os exames e fazemos a avaliação com bioimpedância e medidas corporais.' },
  { title: 'Plano alimentar', description: 'Você recebe um plano personalizado, com opções para cada refeição.' },
  { title: 'Acompanhamento', description: 'Nos retornos, avaliamos a sua evolução e ajustamos o que for preciso.' },
]

/** Nota e temas da ficha dela no Google, conferidos em 02/11/2026. Atualizar à mão. */
export const reviewsSummary = {
  rating: '5,0',
  count: '5 avaliações',
}

/** Depoimentos autorizados pelas pacientes, com o texto exato. A foto fica em public/depoimentos e é opcional. */
/** month: mês aproximado da avaliação, a partir do tempo mostrado no Google em 02/11/2026. */
export const testimonials: { author: string; text: string; month: string; photo?: string }[] = [
  {
    author: 'Natália Lemos',
    month: '2026-07',
    photo: asset('/depoimentos/natalia-lemos.png'),
    text: `Minha experiência foi simplesmente excelente! Desde o primeiro atendimento fui acolhida com muito carinho, atenção e profissionalismo. É nítido o cuidado e a dedicação em entender as necessidades de cada paciente, tornando tudo muito leve e personalizado.
O atendimento é extremamente humanizado, feito com empatia, respeito e sem julgamentos, o que faz toda a diferença durante o acompanhamento. Me senti ouvida, motivada e muito bem orientada em cada etapa.
Recomendo de olhos fechados para quem procura uma nutricionista competente, atenciosa e verdadeiramente comprometida com a saúde e o bem-estar dos seus pacientes. Parabéns pelo trabalho impecável!`,
  },
  {
    author: 'Sarah Ferreira',
    month: '2026-08',
    photo: asset('/depoimentos/sarah-ferreira.png'),
    text: `Faço acompanhamento com a Carol há mais de um ano e só tenho elogios. Ela sempre acompanha minha evolução de perto, solicita os exames quando necessário e monta planos alimentares práticos, com opções de substituição acessíveis e fáceis de seguir.
Com a Carol, consegui seguir a dieta como nunca antes e estou alcançando objetivos que achei que seriam muito difíceis. O acompanhamento dela faz toda a diferença, porque além de ser uma profissional extremamente competente, é gentil, acolhedora e está sempre disponível para orientar quando preciso.
Recomendo a Carol de olhos fechados para quem procura uma nutricionista humana, dedicada e realmente comprometida com a saúde e os resultados dos seus pacientes.`,
  },
  {
    author: 'Aline Martins',
    month: '2026-07',
    text: 'A Carolyne é aquela profissional que todo mundo deveria ter a chance de conhecer. Eu tinha muito medo de nutricionista, mas ela desconstruiu todo esse trauma com pura empatia e profissionalismo. Sendo neurodivergente, minhas barreiras com texturas e temperaturas de alimentos sempre foram um desafio, e a Carolyne transformou isso em cuidado. Em vez de restrições e terrorismo alimentar, ganhei um plano feito verdadeiramente para mim, respeitando cada detalhe da minha vida. Me senti ouvida, validada e, acima de tudo, muito acolhida. Sou extremamente grata por todo o carinho e dedicação dela!',
  },
  {
    author: 'Geovana Izabela',
    month: '2026-08',
    photo: asset('/depoimentos/geovana-izabela.png'),
    text: 'Carolyne é uma excelente profissional! Extremamente atenciosa, dedicada e sempre disposta a ouvir e orientar com muito cuidado. Seu atendimento é acolhedor, personalizado e transmite muita confiança. Recomendo de olhos fechados para quem procura uma nutricionista competente e comprometida com a saúde e o bem-estar dos pacientes.',
  },
  {
    author: 'Maressa Gouveia',
    month: '2026-08',
    text: `A Carol é uma nutricionista maravilhosa! O grande diferencial dela é o cuidado, a atenção e o carinho com que acompanha cada paciente. Dá para perceber que ela nasceu para cuidar de pessoas e que a nutrição é, de fato, a sua vocação.
Estou cada dia mais perto do meu objetivo e tenho certeza de que, sem o acompanhamento dela, isso não seria possível. Sou muito grata por todo o suporte e incentivo ao longo desse processo. Super recomendo o trabalho dela!`,
  },
]

export const faq = [
  {
    question: 'Como faço para agendar uma consulta?',
    answer: 'É só me chamar pelo WhatsApp, no botão de agendamento desta página.',
  },
  {
    question: 'Preciso preencher alguma coisa antes da consulta?',
    answer: 'Sim. Você responde a um questionário pré-consulta sobre a sua saúde, rotina e alimentação. Não existem respostas certas ou erradas: quanto mais sincera você for, mais eu consigo te ajudar.',
  },
  {
    question: 'Preciso enviar exames?',
    answer: 'Sim, antes da consulta você é orientada a enviar os seus exames laboratoriais mais recentes. Eles ajudam a entender melhor o seu contexto de saúde.',
  },
  {
    question: 'O plano alimentar é igual para todas?',
    answer: 'Não. Ele é montado para você, respeitando a sua realidade, os seus gostos e o seu momento de vida.',
  },
  {
    question: 'Quais são os valores e as formas de atendimento?',
    answer: 'Essas informações são passadas pelo WhatsApp, junto com os horários disponíveis.',
  },
]
