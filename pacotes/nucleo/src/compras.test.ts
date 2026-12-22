import { describe, expect, it } from 'vitest'
import { itensDeCompra } from './compras'

describe('itensDeCompra', () => {
  it('separa por OU e tira a quantidade', () => {
    expect(itensDeCompra('100 a 120g de frango desfiado OU 100 a 120g carne moída OU 100 a 120g músculo ou carne de panela')).toEqual([
      'Frango desfiado',
      'Carne moída',
      'Músculo',
      'Carne de panela',
    ])
  })

  it('separa por + e ignora o modo de preparo', () => {
    expect(itensDeCompra('Suco de 1 limão espremido + 10 gotas de própolis + 1 pitada de gengibre em pó. Misturar em 50 ml de água')).toEqual([
      'Suco de 1 limão espremido',
      'Própolis',
      'Gengibre em pó',
    ])
  })

  it('tira medidas caseiras e observações entre parênteses com número', () => {
    expect(itensDeCompra('1 colher de sopa de pasta de amendoim ou doce de leite (15 g)')).toEqual(['Pasta de amendoim', 'Doce de leite'])
    expect(itensDeCompra('1 iogurte sem lactose (170 g)')).toEqual(['Iogurte sem lactose'])
  })

  it('lista de temperos separada por vírgula', () => {
    expect(itensDeCompra('Limão espremido, Azeite, Mostarda, Orégano')).toEqual(['Limão espremido', 'Azeite', 'Mostarda', 'Orégano'])
  })

  it('linha vazia não vira item', () => {
    expect(itensDeCompra('  ')).toEqual([])
  })
})

describe('itensDeCompra com orientações no meio', () => {
  it('ignora parênteses, explicações depois de traço e detalhes de preparo', () => {
    expect(itensDeCompra('1 fatia de pão integral + 1 colher de sopa de requeijão (pode ser cottage, creme de ricota, ou fatia de queijo e TENTAR ser light ou sem lactose)')).toEqual(['Pão integral', 'Requeijão'])
    expect(itensDeCompra('1 iogurte sem lactose ou desnatado (170 g)')).toEqual(['Iogurte sem lactose'])
    expect(itensDeCompra('Cavalinha - ótimo diurético, porém uso ocasional, não fazer uso prolongado.')).toEqual(['Cavalinha'])
    expect(itensDeCompra('1 caneca ou xícara de chá ou água saborizada.')).toEqual(['Água saborizada'])
    expect(itensDeCompra('cenoura ou beterraba cozida ou ralada')).toEqual(['Cenoura', 'Beterraba cozida'])
    expect(itensDeCompra('1 colher de sopa rasa de aveia (15 g) + chia (5g)')).toEqual(['Aveia', 'Chia'])
  })

  it('frase de orientação não vira item', () => {
    expect(itensDeCompra('Nos dias que sai atrasada, pode consumir 2 pães de queijo pequenos.')).toEqual([])
  })
})
