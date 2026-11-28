import { normalizeText } from '@nutri/nucleo/text'
import type { MealPlan, Patient } from '@nutri/nucleo/types'
import { format, parseISO } from 'date-fns'
import { ArrowRight, FilePlus2, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { NewPlanModal } from '../components/plans/NewPlanModal'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

const dietFor = (patient: Patient, plans: MealPlan[]) => {
  const own = plans.filter((plan) => plan.patientId === patient.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return own.find((plan) => plan.status === 'ativo') ?? own.find((plan) => plan.status === 'rascunho') ?? own[0]
}

const statusBadge = {
  ativo: { tone: 'good', label: 'Em uso' },
  rascunho: { tone: 'warn', label: 'Rascunho' },
  arquivado: { tone: 'neutral', label: 'Arquivada' },
} as const

export function DietsPage() {
  const { patients, plans } = useAppData()
  const [query, setQuery] = useState('')
  const [starting, setStarting] = useState<Patient>()

  const visible = useMemo(() => {
    const term = normalizeText(query.trim())
    return patients
      .filter((patient) => patient.status === 'ativo' && normalizeText(patient.name).includes(term))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [patients, query])

  return (
    <>
      <PageHeader title="Dietas" subtitle="Escolha a paciente para montar ou continuar a dieta." />

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrar por nome"
          aria-label="Filtrar pacientes por nome"
          className="h-11 w-full rounded-xl bg-surface pr-4 pl-10 text-sm shadow-card placeholder:text-muted"
        />
      </div>

      <Card className="overflow-hidden">
        {visible.length > 0 ? (
          <ul className="divide-y divide-line">
            {visible.map((patient) => {
              const diet = dietFor(patient, plans)
              return (
                <li key={patient.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 md:px-6">
                  <Avatar name={patient.name} />
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="truncate font-bold">{patient.name}</p>
                    <p className="truncate text-xs text-muted">{patient.goal ?? 'Objetivo não informado'}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted">
                    {diet ? (
                      <>
                        <Badge tone={statusBadge[diet.status].tone}>{statusBadge[diet.status].label}</Badge>
                        <span className="whitespace-nowrap">{format(parseISO(diet.updatedAt), 'dd/MM/yyyy')}</span>
                      </>
                    ) : (
                      <Badge tone="neutral">Sem dieta</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {diet ? (
                      <>
                        <Button variant="secondary" size="sm" onClick={() => setStarting(patient)}>
                          Nova
                        </Button>
                        <Link to={`/dietas/${diet.id}`} className={buttonClass('primary', 'sm')}>
                          Continuar
                          <ArrowRight className="size-3.5" aria-hidden />
                        </Link>
                      </>
                    ) : (
                      <Button size="sm" onClick={() => setStarting(patient)}>
                        <FilePlus2 className="size-3.5" aria-hidden />
                        Montar dieta
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState title="Nenhuma paciente encontrada" />
        )}
      </Card>

      <NewPlanModal patient={starting} onClose={() => setStarting(undefined)} />
    </>
  )
}
