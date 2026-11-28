import { pluralize } from '@nutri/nucleo/text'
import { FilePlus2, Trash2 } from 'lucide-react'
import { useNavigate, Link } from 'react-router'
import { Button } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { useConfirm } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { BASE_PLAN_ID } from '../data/mock'
import { useAppData } from '../data/store'

export function PlansPage() {
  const { plans, patients, sectionTemplates, createPlan, deletePlan, deleteSectionTemplate } = useAppData()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const templates = plans.filter((plan) => !plan.patientId)
  const inUse = plans.filter((plan) => plan.patientId && plan.status === 'ativo')

  return (
    <>
      <PageHeader
        title="Modelos de dieta"
        subtitle="Monte uma vez e reaproveite nas dietas das pacientes."
        actions={
          <Button onClick={() => navigate(`/planos/${createPlan(undefined, { kind: 'modelo', planId: BASE_PLAN_ID }, 'Novo modelo').id}`)}>
            <FilePlus2 className="size-4" aria-hidden />
            Novo modelo
          </Button>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-2">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <SectionCard title="Dietas modelo">
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 px-3">
              {templates.map((plan) => (
                <li key={plan.id} className="flex items-center gap-2 rounded-2xl p-2 hover:bg-canvas">
                  <Link to={`/planos/${plan.id}`} className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{plan.name}</span>
                    <span className="block text-xs text-muted">{pluralize(plan.sections.length, 'seção', 'seções')}</span>
                  </Link>
                  {plan.id !== BASE_PLAN_ID && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Excluir ${plan.name}`}
                      onClick={async () => {
                        if (await confirm({ title: `Excluir o modelo "${plan.name}"?`, message: 'As dietas já criadas a partir dele não mudam.', confirmLabel: 'Excluir', danger: true })) deletePlan(plan.id)
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard title="Dietas em uso">
            {inUse.length > 0 ? (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 px-3">
                {inUse.map((plan) => (
                  <li key={plan.id}>
                    <Link to={`/dietas/${plan.id}`} className="block rounded-2xl p-2 hover:bg-canvas">
                      <span className="block truncate text-sm font-bold">{patients.find((p) => p.id === plan.patientId)?.name}</span>
                      <span className="block text-xs text-muted">{plan.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Nenhuma dieta em uso" />
            )}
          </SectionCard>
        </div>

        <SectionCard title="Refeições e textos salvos">
          {sectionTemplates.length > 0 ? (
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1 px-3">
              {sectionTemplates.map((template) => (
                <li key={template.id} className="flex items-center gap-2 rounded-2xl p-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{template.name}</p>
                    <p className="truncate text-xs text-muted">
                      {template.section.detail ?? template.section.groups.map((g) => g.title).filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Excluir ${template.name}`}
                    onClick={async () => {
                      if (await confirm({ title: `Excluir "${template.name}" dos modelos?`, confirmLabel: 'Excluir', danger: true })) deleteSectionTemplate(template.id)
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <Card>
              <EmptyState title="Nenhum modelo salvo" />
            </Card>
          )}
        </SectionCard>
      </div>
    </>
  )
}
