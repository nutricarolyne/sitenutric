import { CircleCheck, CircleMinus, CircleX, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Badge, type BadgeTone } from '../ui/Badge'
import type { Check, CheckStatus } from './systemChecks'

export const checkBadges: Record<CheckStatus, { tone: BadgeTone; label: string; icon: LucideIcon }> = {
  ok: { tone: 'good', label: 'Funcionando', icon: CircleCheck },
  atencao: { tone: 'warn', label: 'Atenção', icon: TriangleAlert },
  erro: { tone: 'danger', label: 'Com erro', icon: CircleX },
  desligado: { tone: 'neutral', label: 'Não configurado', icon: CircleMinus },
}

export function CheckList({ checks }: { checks: Check[] }) {
  return (
    <ul className="divide-y divide-line">
      {checks.map(({ id, label, status, detail }) => {
        const badge = checkBadges[status]
        return (
          <li key={id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5 px-5 py-3.5 md:px-6">
            <div className="min-w-0 flex-1 basis-64">
              <p className="font-semibold">{label}</p>
              <p className="mt-0.5 text-sm text-muted">{detail}</p>
            </div>
            <Badge tone={badge.tone} icon={badge.icon}>
              {badge.label}
            </Badge>
          </li>
        )
      })}
    </ul>
  )
}
