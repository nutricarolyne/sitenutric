// Busca de alimentos enquanto a nutricionista digita a dieta, sem acento e em qualquer ordem.
import { normalizeText } from './text'

/** Parte da linha atual que está sendo digitada; depois de um " OU " começa outro alimento. */
export function currentQuery(value: string, caret: number) {
  const lineStart = value.lastIndexOf('\n', caret - 1) + 1
  const before = value.slice(lineStart, caret)
  const lastOu = before.toUpperCase().lastIndexOf(' OU ')
  const start = lastOu >= 0 ? lastOu + 4 : 0
  return { query: before.slice(start).trimStart(), from: lineStart + start + (before.slice(start).length - before.slice(start).trimStart().length), to: caret }
}

/** Todas as palavras digitadas precisam aparecer, em qualquer ordem e sem contar acentos. */
export function matchFoods<T extends { label: string }>(foods: T[], query: string, limit = 6) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  if (words.join('').length < 2) return []
  return foods.filter((food) => {
    const label = normalizeText(food.label)
    return words.every((word) => label.includes(word))
  }).slice(0, limit)
}
