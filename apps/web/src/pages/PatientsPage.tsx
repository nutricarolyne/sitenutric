import { formatShortDate } from '@nutri/nucleo/dates'
import { lastCompletedFor, nextAppointmentFor } from '@nutri/nucleo/selectors'
import { normalizeText, pluralize } from '@nutri/nucleo/text'
import type { PatientStatus } from '@nutri/nucleo/types'
import { CircleDashed, Search, UserCheck, UserPlus, UserRoundX, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { NewPatientModal } from '../components/patients/NewPatientModal'
import { patientStatusBadge } from '../components/patients/patientStatus'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, StatTile, type TileTone } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

type StatusFilter = PatientStatus | 'todos'

const filters: { value: StatusFilter; label: string }[] = [
  { value: 'ativo', label: 'Ativas' },
  { value: 'pre-cadastro', label: 'Pré-cadastros' },
  { value: 'inativo', label: 'Inativas' },
  { value: 'todos', label: 'Todas' },
]

/** Cards de situação: filtram a lista e contam as pacientes que passam pela busca. */
const statusCards: { value: PatientStatus; icon: LucideIcon; tone: TileTone }[] = [
  { value: 'ativo', icon: UserCheck, tone: 'lime' },
  { value: 'pre-cadastro', icon: CircleDashed, tone: 'peach' },
  { value: 'inativo', icon: UserRoundX, tone: 'lilac' },
]

export function PatientsPage() {
  const { patients, appointments } = useAppData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ativo')
  const [choiceOpen, setChoiceOpen] = useState(false)
  const now = new Date()

  // Pacientes que passam pela busca; os cards contam a partir delas e a lista ainda filtra pela situação.
  const matching = useMemo(() => {
    const term = normalizeText(query.trim())
    return patients.filter((p) => normalizeText(`${p.name} ${p.goal ?? ''}`).includes(term)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [patients, query])
  const visible = statusFilter === 'todos' ? matching : matching.filter((p) => p.status === statusFilter)

  return (
    <>
      <PageHeader
        title="Pacientes"
        subtitle={pluralize(visible.length, 'paciente encontrada', 'pacientes encontradas')}
        actions={
          <Button onClick={() => setChoiceOpen(true)}>
            <UserPlus className="size-4" aria-hidden />
            Nova paciente
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-3 gap-3">
        {statusCards.map(({ value, icon, tone }) => (
          <StatTile
            key={value}
            label={filters.find((filter) => filter.value === value)?.label ?? ''}
            value={matching.filter((p) => p.status === value).length}
            icon={icon}
            tone={tone}
            active={statusFilter === value}
            onClick={() => setStatusFilter(statusFilter === value ? 'todos' : value)}
          />
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar por nome ou objetivo"
            aria-label="Filtrar pacientes"
            className="h-11 w-full rounded-xl bg-surface pr-4 pl-10 text-sm shadow-card placeholder:text-muted"
          />
        </div>
        <div role="group" aria-label="Filtrar por situação" className="grid w-full grid-cols-4 rounded-xl bg-surface p-1 shadow-card sm:flex sm:w-auto">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusFilter === value}
              onClick={() => setStatusFilter(value)}
              className={`h-9 cursor-pointer rounded-lg px-1 text-[13px] font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-sm ${
                statusFilter === value ? 'bg-fill text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        {visible.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="text-xs whitespace-nowrap text-muted">
              <tr>
                <th scope="col" className="px-4 pt-5 pb-3 font-semibold md:px-6">Paciente</th>
                <th scope="col" className="hidden px-4 pt-5 pb-3 font-semibold lg:table-cell">Objetivo</th>
                <th scope="col" className="hidden px-4 pt-5 pb-3 font-semibold md:table-cell">Última consulta</th>
                <th scope="col" className="hidden px-4 pt-5 pb-3 font-semibold sm:table-cell">Próxima consulta</th>
                <th scope="col" className="px-4 pt-5 pb-3 font-semibold md:px-6">Situação</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((patient) => {
                const last = lastCompletedFor(appointments, patient.id)
                const next = nextAppointmentFor(appointments, patient.id, now)
                return (
                  <tr key={patient.id} className="relative border-t border-line transition-colors hover:bg-brand-50">
                    <td className="px-4 py-3.5 md:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar name={patient.name} />
                        <div className="min-w-0">
                          {/* O ::after estende o link para a linha inteira da tabela. */}
                          <Link to={`/pacientes/${patient.id}`} className="font-bold after:absolute after:inset-0">
                            {patient.name}
                          </Link>
                          <p className="text-xs text-muted lg:hidden">{patient.goal}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-muted lg:table-cell">{patient.goal ?? '—'}</td>
                    <td className="hidden px-4 py-3.5 text-muted tabular-nums md:table-cell">
                      {last ? formatShortDate(last.start) : '—'}
                    </td>
                    <td className="hidden px-4 py-3.5 font-semibold tabular-nums sm:table-cell">
                      {next ? formatShortDate(next.start) : <span className="font-normal text-muted">Não marcada</span>}
                    </td>
                    <td className="px-4 py-3.5 md:px-6">
                      <Badge tone={patientStatusBadge[patient.status].tone}>{patientStatusBadge[patient.status].label}</Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : patients.length === 0 ? (
          <EmptyState title="Você ainda não tem pacientes">
            <button type="button" onClick={() => setChoiceOpen(true)} className="cursor-pointer font-semibold text-brand-700 hover:underline">
              Cadastrar a primeira paciente
            </button>
          </EmptyState>
        ) : (
          <EmptyState title="Nenhuma paciente com esses filtros">
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStatusFilter('todos')
              }}
              className="cursor-pointer font-semibold text-brand-700 hover:underline"
            >
              Limpar filtros
            </button>
          </EmptyState>
        )}
      </Card>

      <NewPatientModal open={choiceOpen} onClose={() => setChoiceOpen(false)} />
    </>
  )
}
