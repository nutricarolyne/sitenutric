import type { FoodItem } from '@nutri/nucleo/types'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'

export const foodCategories = ['Pães e carboidratos', 'Proteínas', 'Laticínios', 'Frutas', 'Legumes e verduras', 'Gorduras e temperos', 'Bebidas', 'Outros']

// Itens e medidas tirados do plano base em Word da Carolyne. Ela pode incluir e remover os seus.
const seed: Record<string, string[]> = {
  'Pães e carboidratos': [
    '1 fatia de pão integral',
    '1 pão francês pequeno (50 g)',
    '2 colheres de sopa de arroz (60g)',
    '1 concha pequena de feijão (60g)',
    '1 colher de sopa rasa de aveia (15 g)',
    '1 colher de sopa de granola',
    '2 pães de queijo pequenos',
    '1 xícara de pipoca (milho para estourar)',
  ],
  Proteínas: [
    '100 a 120g de frango desfiado',
    '100 a 120g de carne moída',
    '100 a 120g de músculo ou carne de panela',
    '60 g de frango desfiado',
    'omelete com 2 ovos',
  ],
  Laticínios: [
    '1 iogurte sem lactose ou desnatado (170 g)',
    '1 colher de sopa de requeijão',
    '1 colher de sopa de requeijão light',
    '1 colher de sopa de leite em pó',
    '1 fatia de mussarela',
  ],
  Frutas: [
    '1 banana média (90 g)',
    '1 maçã média (130 g)',
    '10 uvas verdes',
    '5 morangos picados',
    '1 manga picada em cubos',
    '1 laranja',
    '1 mexerica',
    '3 tâmaras',
  ],
  'Legumes e verduras': [
    'abobrinha + cenoura na air fryer',
    'cenoura ou beterraba cozida ou ralada',
    'brócolis cozido',
    'couve refogada',
    'rúcula com tomate',
    '2 folhas de alface',
    '2 fatias de tomate',
  ],
  'Gorduras e temperos': [
    '1 colher de chá de azeite (5 ml)',
    '1 limão espremido',
    '1 colher de mostarda',
    '1 colher de sopa de pasta de amendoim (15 g)',
    'chia (5 g)',
  ],
  Bebidas: [
    '1 copo de 200ml de suco natural de fruta sem açúcar',
    '1 caneca ou xícara de chá',
    '1 copo de vitamina de fruta',
    'Caldo ou sopa (1 a 2 conchas)',
  ],
}

export function seedFoods(): FoodItem[] {
  return Object.entries(seed).flatMap(([category, labels]) =>
    labels.map((label, index) => ({ id: `f-${category}-${index}`, ownerId: DEFAULT_NUTRITIONIST_ID, category, label })),
  )
}
