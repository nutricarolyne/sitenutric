import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function Card({ className = '', id, children }: { className?: string; id?: string; children: ReactNode }) {
  return (
    <div id={id} className={`rounded-3xl bg-surface shadow-card ${className}`}>
      {children}
    </div>
  )
}

export function SectionCard({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string
  /** Ícone pequeno antes do título. */
  icon?: LucideIcon
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 md:px-6">
        <h2 className="flex items-center gap-2.5 text-base font-bold tracking-tight">
          {Icon && (
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Icon className="size-4" aria-hidden />
            </span>
          )}
          {title}
        </h2>
        {action}
      </div>
      <div className="pb-3">{children}</div>
    </Card>
  )
}

export type TileTone = 'lime' | 'sky' | 'peach' | 'lilac'

const tileTones: Record<TileTone, string> = {
  lime: 'bg-lime-soft text-lime-ink',
  sky: 'bg-sky-soft text-sky-ink',
  peach: 'bg-peach-soft text-peach-ink',
  lilac: 'bg-lilac-soft text-lilac-ink',
}

export function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  tone,
  active,
  onClick,
}: {
  label: string
  value: ReactNode
  hint?: string
  icon: LucideIcon
  tone: TileTone
  /** Com onClick, o card vira um filtro da lista da tela; active marca o filtro em uso. */
  active?: boolean
  onClick?: () => void
}) {
  // Rótulo em cima, número grande embaixo e ícone no canto: o número é o que se lê primeiro.
  const content = (
    <>
      {/* Cartão estreito (3 por linha no celular): o ícone some para o rótulo caber inteiro. */}
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 pt-1 text-xs leading-snug font-semibold text-muted sm:text-sm">{label}</p>
        <span className={`hidden size-9 shrink-0 @[10rem]:inline-flex items-center justify-center rounded-xl ${tileTones[tone]}`}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <p className="mt-1 text-[2rem] leading-none font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </>
  )
  if (!onClick) return <Card className="@container p-3.5 sm:p-5">{content}</Card>
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`@container cursor-pointer rounded-3xl bg-surface p-3.5 text-left sm:p-5 shadow-card transition hover:-translate-y-0.5 ${active ? 'bg-brand-50 ring-2 ring-brand-700' : ''}`}
    >
      {content}
    </button>
  )
}
