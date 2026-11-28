import { describe, expect, it } from 'vitest'
import { currentQuery, matchFoods } from './foodSearch'

const foods = [{ label: '100 a 120g de frango desfiado' }, { label: '1 maçã média (130 g)' }, { label: '1 banana média (90 g)' }]

describe('filtro de alimentos', () => {
  it('ignora acentos e aceita palavras fora de ordem', () => {
    expect(matchFoods(foods, 'maca')).toEqual([foods[1]])
    expect(matchFoods(foods, 'desfiado frango')).toEqual([foods[0]])
    expect(matchFoods(foods, 'media')).toEqual([foods[1], foods[2]])
  })

  it('não busca com menos de 2 letras nem sem resultado', () => {
    expect(matchFoods(foods, 'f')).toEqual([])
    expect(matchFoods(foods, '  ')).toEqual([])
    expect(matchFoods(foods, 'abacaxi')).toEqual([])
  })

  it('usa só a linha do cursor', () => {
    const value = 'arroz\nfran\nfeijão'
    expect(currentQuery(value, 10)).toEqual({ query: 'fran', from: 6, to: 10 })
  })

  it('depois de OU busca só o novo alimento', () => {
    const value = '1 maçã média OU ban'
    expect(currentQuery(value, value.length)).toEqual({ query: 'ban', from: 16, to: 19 })
  })

  it('funciona na primeira linha e com espaços no início', () => {
    expect(currentQuery('  mac', 5)).toEqual({ query: 'mac', from: 2, to: 5 })
    expect(currentQuery('', 0)).toEqual({ query: '', from: 0, to: 0 })
  })
})
