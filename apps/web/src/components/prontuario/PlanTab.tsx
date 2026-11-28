import type { Patient } from '@nutri/nucleo/types'
import { format, parseISO } from 'date-fns'
import { FilePlus2, FileText, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAppData } from '../../data/store'
import { NewPlanModal } from '../plans/NewPlanModal'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'

const statusLabel = { rascunho: 'Rascunho', ativo: 'Em uso', arquivado: 'Arquivada' }

export function PlanTab({ patient }: { patient: Patient }) {
  const { plans, deletePlan } = useAppData()
  const confirm = useConfirm()
  const [pickerOpen, setPickerOpen] = useState(false)

  const patientPlans = plans.filter((p) => p.patientId === patient.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <SectionCard
      title="Dietas"
      action={
        <Button size="sm" onClick={() => setPickerOpen(true)}>
          <FilePlus2 className="size-3.5" aria-hidden />
          Montar dieta
        </Button>
      }
    >
      {patientPlans.length > 0 ? (
        <ul className="grid gap-2 px-3 md:px-4">
          {patientPlans.map((plan) => (
            <li key={plan.id} className="flex items-center gap-3 rounded-2xl bg-canvas/70 p-3">
              <FileText className="size-5 shrink-0 text-brand-700" aria-hidden />
              <Link to={`/dietas/${plan.id}`} className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{plan.name}</span>
                <span className="block text-xs text-muted">Atualizada em {format(parseISO(plan.updatedAt), 'dd/MM/yyyy')}</span>
              </Link>
              <Badge tone={plan.status === 'ativo' ? 'good' : 'neutral'}>{statusLabel[plan.status]}</Badge>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Excluir ${plan.name}`}
                onClick={async () => {
                  if (await confirm({ title: `Excluir a dieta "${plan.name}"?`, message: 'Não dá para desfazer.', confirmLabel: 'Excluir', danger: true })) deletePlan(plan.id)
                }}
              >
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nenhuma dieta ainda" />
      )}

      <NewPlanModal patient={pickerOpen ? patient : undefined} onClose={() => setPickerOpen(false)} />
    </SectionCard>
  )
}
