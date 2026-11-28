import type { MealLog } from '@nutri/nucleo/types'
import { Apple, Coffee, Moon, Sandwich, Soup, Utensils, UtensilsCrossed, type LucideIcon } from 'lucide-react'

/** Ícone discreto de cada refeição, para registros sem foto. */
const mealIcons: Record<string, LucideIcon> = {
  'Café da manhã': Coffee,
  'Lanche da manhã': Apple,
  Almoço: UtensilsCrossed,
  'Lanche da tarde': Sandwich,
  Jantar: Soup,
  Ceia: Moon,
}

export const mealIcon = (meal: string) => mealIcons[meal] ?? Utensils

/**
 * Foto do registro ou, sem foto, um fundo neutro com o ícone da refeição e o começo da descrição.
 * showNote: false para miniaturas pequenas, onde só o ícone cabe.
 */
export function MealVisual({ log, className = '', showNote = true, alt = '' }: { log: MealLog; className?: string; showNote?: boolean; alt?: string }) {
  if (log.photo) return <img src={log.photo} alt={alt} className={`object-cover ${className}`} />
  const Icon = mealIcon(log.meal)
  return (
    <span className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-50 to-canvas text-center ring-1 ring-line ring-inset ${showNote ? 'p-5' : 'p-2'} ${className}`}>
      <Icon className="size-7 text-brand-700/70" strokeWidth={1.5} aria-hidden />
      {showNote && log.note && <span className="line-clamp-4 font-display text-sm leading-snug text-ink/80 italic">“{log.note}”</span>}
    </span>
  )
}
