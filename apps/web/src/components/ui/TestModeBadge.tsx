import { FlaskConical } from 'lucide-react'
import { conectado } from '../../data/nuvem'

/** Lembra, em toda tela com dados, que o site ainda roda com dados de exemplo e sem servidor. */
export function TestModeBadge() {
  if (conectado) return null
  return (
    <span
      title="Modo de teste: os dados ficam só neste navegador. Use apenas dados fictícios."
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warn-soft px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-warn"
    >
      <FlaskConical className="size-3.5" aria-hidden />
      <span className="sr-only sm:not-sr-only">Modo de teste</span>
    </span>
  )
}
