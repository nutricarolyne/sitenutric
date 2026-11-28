import type { ReactNode } from 'react'

export const inputClass =
  'h-11 w-full rounded-xl border border-line bg-canvas/50 px-3.5 text-sm text-ink placeholder:text-muted focus:bg-surface'

export const textareaClass =
  'min-h-20 w-full rounded-xl border border-line bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:bg-surface'

export function Field({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
    </label>
  )
}
