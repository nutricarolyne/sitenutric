import { describe, expect, it } from 'vitest'
import { timeAgo } from './dates'

describe('timeAgo', () => {
  const now = new Date(2026, 10, 2)

  it.each([
    ['2026-11', 'este mês'],
    ['2026-10', 'um mês atrás'],
    ['2026-07', '4 meses atrás'],
    ['2026-08', '3 meses atrás'],
    ['2025-11', 'um ano atrás'],
    ['2024-05', '2 anos atrás'],
  ])('%s vira "%s"', (month, expected) => {
    expect(timeAgo(month, now)).toBe(expected)
  })
})
