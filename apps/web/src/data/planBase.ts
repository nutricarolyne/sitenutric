import { newId } from '@nutri/nucleo/ids'
import type { PlanGroup, PlanSection, PlanSectionKind } from '@nutri/nucleo/types'

// Conteúdo do "PLANO ALIMENTAR BASE.docx" da Carolyne, no formato do editor.

export const planIntro =
  'Esse cardápio pode ser seguido de segunda a domingo. Nos finais de semana as mesmas quantidades e opções podem ser mantidas. Uma vez por semana você pode fazer uma refeição livre sem culpa.'

const group = (title: string, ...lines: string[]): PlanGroup => ({ id: newId('g'), title, body: lines.join('\n') })

const section = (
  kind: PlanSectionKind,
  title: string,
  options: { detail?: string; intro?: string; notes?: string; groups?: PlanGroup[] } = {},
): PlanSection => ({ id: newId('s'), kind, title, groups: [], ...options })

export function baseSections(): PlanSection[] {
  return [
    section('texto', 'Temperos naturais 🌿', {
      groups: [
        group(
          'Base para quase tudo (refogados)',
          'Esses são os mais fáceis para começar.',
          'Alho, Cebola, Alho-poró, Cebolinha, Salsa',
          'Pode fazer um temperinho caseiro com alho, cebola, azeite, salsa e cebolinha e deixar na geladeira.',
        ),
        group('Para carnes (frango, carne moída, hambúrguer)', 'Páprica defumada, Cúrcuma (açafrão-da-terra), Pimenta-do-reino, Orégano, Alecrim.'),
        group(
          'Para legumes (air fryer ou cozidos)',
          'Orégano, Alecrim, Alho em pó, Páprica, Cúrcuma, Pimenta-do-reino',
          'legumes + azeite + páprica + orégano → fica ótimo na air fryer.',
        ),
        group('Para saladas', 'Limão espremido, Azeite, Mostarda, Orégano, Manjericão, Hortelã'),
        group(
          'Mistura de tempero natural (tipo “sazón caseiro”)',
          'Misturar:',
          '1 colher sopa páprica doce + 1 colher sopa cebola em pó',
          '1 colher sopa alho em pó + 1 colher chá cúrcuma',
          '1 colher chá pimenta-do-reino + 1 colher chá orégano',
          '1 colher chá sal marinho ou rosa',
          'Guardar em potinho. Usar 1 colher de chá nas preparações.',
        ),
      ],
    }),
    section('agua', 'Ingestão de água', {
      detail: '3,0 a 3,5 litros por dia',
      intro: 'Tentar tomar 3 garrafas da sua garrafa verde até as 18/19h da noite!',
    }),
    section('refeicao', 'Ao acordar - em jejum', {
      intro: 'Escolher uma das opções:',
      groups: [
        group('Opção 1', 'Suco de 1 limão espremido + 10 gotas de própolis verde, de preferência sem álcool + 1 pitada de açafrão/cúrcuma. Misturar em 50 ml de água'),
        group('Opção 2', 'Suco de 1 limão espremido + 10 gotas de própolis + 1 pitada de gengibre em pó. Misturar em 50 ml de água'),
      ],
      notes: '(Aguardar cerca de 10 minutos para o café da manhã)',
    }),
    section('refeicao', 'Café da manhã', {
      detail: '06:00 a 06:30',
      groups: [
        group(
          'Opção 1',
          '1 fatia de pão integral + 1 colher de sopa de requeijão (pode ser cottage, creme de ricota, ou fatia de queijo e TENTAR ser light ou sem lactose)',
          '10 uvas verdes 1 banana média (90 g)',
          '1 copo de 200ml de suco natural de fruta sem açúcar (opcional)',
        ),
        group(
          'Opção 2',
          '1 iogurte sem lactose ou desnatado (170 g)',
          '1 colher de sopa de leite em pó',
          '1 colher de sopa rasa de aveia (15 g) + chia (5g)',
          '5 morangos picados ou 15 uvas verdes',
          '1 colher de sopa de granola',
        ),
      ],
      notes:
        'Obs:\n1 colher de sopa cheia de leite em pó (10 g) misturado na caneca café (toma as 07h30 nos dias de trabalho)\nNos dias que sai atrasada, pode consumir 2 pães de queijo pequenos.',
    }),
    section('refeicao', 'Lanche da manhã', {
      detail: '09:00 a 09:30',
      groups: [
        group(
          'Opção 1',
          '1 maçã média (130 g) OU 1 banana média OU 1 punhado de uva verde (10 unidades) OU 1 manga picada em cubos',
          '1 caneca ou xícara de chá ou água saborizada.',
        ),
        group(
          'Chás',
          'Chá verde - máximo 1 xícara por dia',
          'Erva doce e/ou Gengibre - ✔ excelente para digestão e não interfere com os medicamentos.',
          'Hortelã - ✔ excelentes para digestão e não interferem com os medicamentos. Sobre a azia, observe se piora. Se piorar, troque por erva-doce ou gengibre.',
          'Cavalinha - ótimo diurético, porém uso ocasional, não fazer uso prolongado.',
          'Hibisco - máximo 1 xícara por dia.',
        ),
      ],
    }),
    section('refeicao', 'Almoço', {
      detail: '12:00 a 12:30',
      intro: '2 colheres de sopa de arroz (60g) + 1 concha pequena de feijão (60g)',
      groups: [
        group('Proteína (escolher 1)', '100 a 120g de frango desfiado OU 100 a 120g carne moída OU 100 a 120g músculo ou carne de panela'),
        group(
          'Legumes/verduras: escolher mínimo 1 opção (80 a 100g de cada). Se não tiver no dia algum legume, prosseguir sem culpa.',
          'abobrinha + cenoura na air fryer',
          'cenoura ou beterraba cozida ou ralada',
          'brócolis cozido (pode por na air fryer)',
          'couve refogada',
          'rúcula com tomate',
        ),
        group('Temperar se quiser com', '1 colher de chá de azeite (5 ml) OU 1 limão espremido OU 1 colher de mostarda'),
        group('Sobremesa (diária permitida)', '1 quadradinho de chocolate ao leite OU 3 tâmaras OU 1 laranja ou 1 mexerica'),
      ],
    }),
    section('refeicao', 'Lanche da tarde 1', {
      detail: '15:00 a 15:30',
      groups: [
        group('Opção 2', '1 banana + 1 colher de leite em pó', '1 colher de sopa de pasta de amendoim ou doce de leite (15 g)'),
        group('Opção 3', '1 iogurte sem lactose (170 g)', '1 colher de aveia (15 g)', '1 fruta picadinha (1 banana ou 5 morangos ou 10 uvas verdes)'),
      ],
      notes: 'Treinos Muay Thai: quinta 19:30 a 20:30 / segunda e quarta 20:00 a 21:00',
    }),
    section('refeicao', 'Lanche da tarde 2', {
      detail: '19:00 a 19:30',
      intro: 'Opção pré treino para os dias de segunda, quarta e quinta, e de lanche comum nos outros dias da semana que não treina.',
      groups: [
        group(
          '',
          '1 pão francês pequeno (50 g)',
          '60 g de frango desfiado + 1 colher de sopa de requeijão light ou 1 fatia de mussarela',
          '2 folha de alface (o americana é mais crocante mas pode ser outro tipo de alface) ou rúcula.',
          '2 fatias de tomate',
        ),
      ],
    }),
    section('refeicao', 'Lanche da noite', {
      detail: '21:00 a 21:30',
      groups: [
        group(
          'Opção 1',
          'Sopa de batatas e cenoura (2 a 3 batatas inglesas médias + 1 a 2 cenouras)',
          '(se for curry, usar 1 a 2 batatas inglesas pequenas a médias + 1 cenoura inteira + 1 a 2 colheres de sopa de arroz (60g))',
        ),
        group(
          'Opção 2',
          'Caldo ou sopa (1 a 2 conchas)',
          'Caldo de moranga com frango desfiado, caldo de mandioca com carne de panela ou outra carne, caldo de batata com frango, outro caldo que preferir',
        ),
        group('Opção 3', '1 xícara de pipoca (milho para estourar)', '1 copo de vitamina de fruta (abacate ou morango ou banana)'),
        group('Opção 4', 'omelete com 2 ovos', 'legumes (exemplos: brócolis, cenoura, milho, picadinho) (4 colheres de sopa)'),
      ],
    }),
  ]
}

export function blankSections(): PlanSection[] {
  const meal = (title: string) => section('refeicao', title, { groups: [group('Opção 1')] })
  return [
    section('agua', 'Ingestão de água'),
    meal('Café da manhã'),
    meal('Lanche da manhã'),
    meal('Almoço'),
    meal('Lanche da tarde'),
    meal('Jantar'),
    meal('Ceia'),
  ]
}

/** Copia gerando novos ids, para a cópia poder ser editada sem afetar a original. */
export function cloneSection(source: PlanSection): PlanSection {
  return { ...source, id: newId('s'), groups: source.groups.map((g) => ({ ...g, id: newId('g') })) }
}

export const newGroup = (title = '') => group(title)

export function newSection(kind: PlanSectionKind): PlanSection {
  if (kind === 'agua') return section('agua', 'Ingestão de água')
  if (kind === 'texto') return section('texto', 'Orientações', { groups: [group('')] })
  return section('refeicao', 'Nova refeição', { groups: [group('Opção 1')] })
}
