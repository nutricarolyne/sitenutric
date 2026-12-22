import type { MealPlan, Patient } from '@nutri/nucleo/types'
import { Apple, ChevronLeft, Citrus, Coffee, Dumbbell, Moon, Salad, Soup, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Profile } from '../../data/profile'

/** O que cada tela da área da paciente recebe. */
export interface PatientScreenProps {
  patient: Patient
  profile: Profile
  /** Dieta publicada (em uso), se houver. */
  diet?: MealPlan
  go: (screen: Screen) => void
}

export type MainScreen = 'inicio' | 'plano' | 'diario' | 'agua' | 'mais'
export type SubScreen = 'evolucao' | 'compras' | 'consultas' | 'ciclo' | 'intestino' | 'contato' | 'perfil' | 'exames' | 'materiais' | 'pagamentos'
export type Screen = MainScreen | SubScreen

export const subScreens: SubScreen[] = ['evolucao', 'compras', 'consultas', 'ciclo', 'intestino', 'contato', 'perfil', 'exames', 'materiais', 'pagamentos']

/** Cabeçalho das telas abertas pelo "Mais", com o botão de voltar. */
export function SubHeader({ title, eyebrow, onBack, children }: { title: string; eyebrow?: string; onBack: () => void; children?: ReactNode }) {
  return (
    <div className="mb-4">
      <button type="button" onClick={onBack} className="-ml-2 inline-flex h-10 cursor-pointer items-center gap-1 rounded-full px-2 text-sm font-semibold text-muted hover:text-brand-900">
        <ChevronLeft className="size-4" aria-hidden />
        Meu espaço
      </button>
      {eyebrow && <p className="mt-1 text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">{eyebrow}</p>}
      <h1 className="font-display text-3xl font-medium text-brand-900">{title}</h1>
      {children && <div className="mt-1.5 text-sm text-muted">{children}</div>}
    </div>
  )
}

/** Cartão claro, com cantos bem arredondados, no estilo do protótipo. */
export function Panel({ className = '', children }: { className?: string; children: ReactNode }) {
  return <section className={`rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line ring-inset ${className}`}>{children}</section>
}

export function PanelTitle({ icon: Icon, title, action }: { icon?: LucideIcon; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-bold">
        {Icon && <Icon className="size-4.5 text-brand-700" aria-hidden />}
        {title}
      </h2>
      {action}
    </div>
  )
}

/** Botão em forma de pílula para escolher opções (sintomas, quantidades...). */
export function Chip({ selected, onClick, children }: { selected?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ring-inset ${
        selected ? 'bg-brand-700 text-white ring-brand-700 dark:text-canvas' : 'bg-surface text-ink ring-line hover:bg-brand-50'
      }`}
    >
      {children}
    </button>
  )
}

/** Barra de progresso simples. */
export function Progress({ value, label }: { value: number; label: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-brand-100">
      <div className="h-full rounded-full bg-brand-700 transition-[width] duration-500" style={{ width: `${percent}%` }} />
    </div>
  )
}

/** Ícone de cada refeição, pelo nome (só decoração). */
export function mealIcon(title: string): LucideIcon {
  const t = title.toLowerCase()
  if (t.includes('acordar') || t.includes('jejum')) return Citrus
  if (t.includes('café')) return Coffee
  if (t.includes('almoço')) return Soup
  if (t.includes('jantar')) return UtensilsCrossed
  if (t.includes('ceia')) return Moon
  if (t.includes('lanche')) return Apple
  if (t.includes('treino')) return Dumbbell
  return Salad
}

export function MealIcon({ title, className = 'size-5' }: { title: string; className?: string }) {
  const Icon = mealIcon(title)
  return <Icon className={className} aria-hidden />
}

/** Primeira linha útil de um grupo do plano, para o resumo da refeição. */
export const firstLine = (body: string) => body.split('\n').map((line) => line.trim()).find(Boolean) ?? ''

/** Tela ou lista sem nada ainda: ícone, uma frase e, se houver, o que fazer. */
export function Vazio({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-2 py-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Icon className="size-7" aria-hidden />
      </span>
      <p className="mt-3 font-bold">{title}</p>
      {children && <p className="mt-1 max-w-xs text-sm text-muted">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
