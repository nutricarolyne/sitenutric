import { waterGoalLiters } from '@nutri/nucleo/rules'
import { formatNumber } from '@nutri/nucleo/text'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { format, parseISO } from 'date-fns'
import { ArrowLeft, CheckCircle2, PanelRight, Printer } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { DietSidePanel } from '../components/plans/DietSidePanel'
import { PlanEditor } from '../components/plans/PlanEditor'
import { PlanHistory } from '../components/plans/PlanHistory'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { inputClass } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon'
import { useProfile } from '../data/profile'
import { useAppData } from '../data/store'

const statusLabel = { rascunho: 'Rascunho', ativo: 'Em uso', arquivado: 'Arquivada' }

export function PlanEditorPage() {
  const { planId } = useParams()
  const { plans, patients, updatePlan, activatePlan } = useAppData()
  const [activeGroupId, setActiveGroupId] = useState<string>()
  const [panelOpen, setPanelOpen] = useState(false)

  const plan = plans.find((p) => p.id === planId)
  const patient = patients.find((p) => p.id === plan?.patientId)
  const profile = useProfile(plan?.ownerId)

  if (!plan) {
    return (
      <Card>
        <EmptyState title="Dieta não encontrada">
          <Link to="/dietas" className="font-semibold text-brand-700 hover:underline">
            Voltar para as dietas
          </Link>
        </EmptyState>
      </Card>
    )
  }

  // Sem grupo escolhido, os alimentos entram na primeira refeição.
  const groups = plan.sections.flatMap((section) => (section.kind === 'agua' ? [] : section.groups.map((group) => ({ section, group }))))
  const target = groups.find(({ group }) => group.id === activeGroupId) ?? groups.find(({ section }) => section.kind === 'refeicao') ?? groups[0]
  const targetLabel = target && [target.section.title, target.group.title].filter(Boolean).join(' › ')

  function insertFood(food: string, mode: 'linha' | 'ou') {
    if (!target || !plan) return
    updatePlan(plan.id, (current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id !== target.section.id
          ? section
          : {
              ...section,
              groups: section.groups.map((group) => {
                if (group.id !== target.group.id) return group
                if (!group.body.trim()) return { ...group, body: food }
                return { ...group, body: `${group.body.trimEnd()}${mode === 'ou' ? ' OU ' : '\n'}${food}` }
              }),
            },
      ),
    }))
  }

  const backTo = patient ? '/dietas' : '/planos'
  const lastWeight = patient?.measurements
    .filter((m) => m.values.peso)
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.values.peso
  const water = waterGoalLiters(lastWeight)

  const facts = patient && [
    { label: 'Objetivo', value: patient.goal },
    { label: 'Alergias', value: patient.record['anamnese.alergias'] },
    { label: 'Intolerâncias', value: patient.record['anamnese.intolerancias'] },
    { label: 'Medicamentos', value: patient.record['anamnese.medicamentos'] },
    { label: 'Gosta de', value: patient.record['inquerito.gosta'] },
    { label: 'Não gosta de', value: patient.record['inquerito.naoGosta'] },
    { label: 'Não consome', value: patient.record['inquerito.naoConsome'] },
    { label: 'Quem prepara', value: patient.record['anamnese.quemProduz'] },
    { label: 'Exercício', value: patient.record['anamnese.modalidade'] },
    { label: 'Peso atual', value: lastWeight ? `${formatNumber(lastWeight)} kg` : undefined },
    { label: 'Observações', value: patient.notes },
  ]

  const message = patient ? `Olá, ${patient.name.split(' ')[0]}! Aqui é a ${profile.shortName}. Estou te enviando a sua dieta.` : ''
  const whatsapp = patient ? whatsappLink(patient.phone, message) : undefined

  const sidePanel = <DietSidePanel plan={plan} patientName={patient?.name} facts={facts} targetLabel={targetLabel} onInsert={insertFood} />

  return (
    <>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        {patient ? 'Dietas' : 'Modelos de dieta'}
      </Link>

      <Card className="mb-5 flex flex-wrap items-center gap-3 p-4 md:p-5">
        <div className="min-w-48 flex-1">
          {patient && <p className="mb-1.5 text-sm font-bold">{patient.name}</p>}
          <input
            aria-label="Nome da dieta"
            value={plan.name}
            onChange={(e) => updatePlan(plan.id, (p) => ({ ...p, name: e.target.value }))}
            className={`${inputClass} font-semibold`}
          />
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
            {patient ? <Badge tone={plan.status === 'ativo' ? 'good' : 'neutral'}>{statusLabel[plan.status]}</Badge> : <Badge tone="neutral">Modelo</Badge>}
            Salva automaticamente às {format(parseISO(plan.updatedAt), 'HH:mm')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {patient && plan.status !== 'ativo' && (
            <Button variant="secondary" onClick={() => activatePlan(plan.id)}>
              <CheckCircle2 className="size-4" aria-hidden />
              Marcar como em uso
            </Button>
          )}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass('secondary')}>
              <WhatsAppIcon className="size-4 text-[#128C4A] dark:text-[#25D366]" />
              WhatsApp
            </a>
          )}
          <PlanHistory plan={plan} />
          <Link to={`/impressao/plano/${plan.id}`} target="_blank" className={buttonClass()}>
            <Printer className="size-4" aria-hidden />
            Imprimir ou PDF
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <nav aria-label="Refeições da dieta" className="sticky top-0 z-10 -mx-1 mb-4 flex gap-1.5 overflow-x-auto bg-canvas px-1 py-2 [scrollbar-width:none]">
            {plan.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => document.getElementById(`secao-${section.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="shrink-0 cursor-pointer rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-muted shadow-card hover:text-ink"
              >
                {section.title || 'Sem título'}
              </button>
            ))}
          </nav>

          <PlanEditor
            plan={plan}
            suggestedWater={water ? `${formatNumber(water, 2)} litros por dia` : undefined}
            activeGroupId={target?.group.id}
            onFocusGroup={setActiveGroupId}
          />
        </div>

        <aside className="hidden xl:sticky xl:top-4 xl:block xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto xl:rounded-3xl xl:bg-surface xl:px-4 xl:pb-4 xl:shadow-card">{sidePanel}</aside>
      </div>

      <Button onClick={() => setPanelOpen(true)} className="fixed right-4 bottom-20 z-20 shadow-xl md:bottom-6 xl:hidden">
        <PanelRight className="size-4" aria-hidden />
        Alimentos
      </Button>
      <Modal open={panelOpen} onClose={() => setPanelOpen(false)} title="Montar dieta">
        {sidePanel}
      </Modal>
    </>
  )
}
