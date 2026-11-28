import type { Patient } from '@nutri/nucleo/types'
import { CopyPlus, FilePlus2, FileText, type LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useAppData, type PlanSource } from '../../data/store'
import { Modal } from '../ui/Modal'

function Choice({ icon: Icon, title, hint, onClick }: { icon: LucideIcon; title: string; hint: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full cursor-pointer items-start gap-3 rounded-2xl p-3 text-left ring-1 ring-line ring-inset hover:bg-brand-50">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
      <span>
        <span className="block text-sm font-bold">{title}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </button>
  )
}

/** Escolhe como começar a dieta da paciente e abre o painel de montagem. */
export function NewPlanModal({ patient, onClose }: { patient?: Patient; onClose: () => void }) {
  const { plans, createPlan } = useAppData()
  const navigate = useNavigate()

  const patientPlans = plans.filter((p) => p.patientId === patient?.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const last = patientPlans.find((p) => p.status === 'ativo') ?? patientPlans[0]
  const templates = plans.filter((p) => !p.patientId)

  function start(source: PlanSource) {
    if (!patient) return
    const plan = createPlan(patient.id, source)
    onClose()
    navigate(`/dietas/${plan.id}`)
  }

  return (
    <Modal open={Boolean(patient)} onClose={onClose} title={patient ? `Dieta de ${patient.name}` : 'Nova dieta'}>
      <div className="grid gap-2">
        {last && <Choice icon={CopyPlus} title="Copiar a última dieta dela" hint="Ajuste só o que mudou no retorno." onClick={() => start({ kind: 'plano', planId: last.id })} />}
        {templates.map((template) => (
          <Choice key={template.id} icon={FileText} title={template.name} hint="Começar a partir deste modelo." onClick={() => start({ kind: 'modelo', planId: template.id })} />
        ))}
        <Choice icon={FilePlus2} title="Em branco" hint="Só com as refeições do dia." onClick={() => start({ kind: 'branco' })} />
      </div>
    </Modal>
  )
}
