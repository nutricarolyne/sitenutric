// Escalas de Bristol e de cor da urina usadas na aba Intestino e Hidratação.
import type { RecordSection } from './prontuario'

export const bristolTypes = [1, 2, 3, 4, 5, 6, 7].map((type) => ({ type, image: `/escalas/bristol-${type}.png` }))

// Cores da imagem da escala dela. A imagem tem 6 tons para 7 tipos, então o tipo 6 (âmbar) usa um tom intermediário.
export const urineTypes = [
  { type: 1, color: '#fef2da' },
  { type: 2, color: '#feee96' },
  { type: 3, color: '#fee453' },
  { type: 4, color: '#fec72e' },
  { type: 5, color: '#ffa41f' },
  { type: 6, color: '#fd8f1e' },
  { type: 7, color: '#fc7b1d' },
]

export const intestinoSections: RecordSection[] = [
  {
    title: 'Hábito intestinal e hidratação',
    fields: [
      { key: 'intestino.esforco', label: 'Precisa fazer esforço ao evacuar?', type: 'simNao' },
      {
        key: 'intestino.frequencia',
        label: 'Frequência que vai ao banheiro',
        options: ['Diariamente - 1 vez ao dia', 'Diariamente - Mais de 1 vez ao dia', 'Em dias alternados ou a cada 2 dias', 'Fica 3 dias ou mais sem evacuar'],
      },
      {
        key: 'hidratacao.consumo',
        label: 'Consumo de água hoje',
        options: ['Média de 500ml', 'Média de 1L a 1,5L', 'Mais de 2L'],
      },
      { key: 'intestino.observacoes', label: 'Alterações no intestino (gases, desconforto, diarreia, constipação...)', type: 'textarea' },
    ],
  },
]
