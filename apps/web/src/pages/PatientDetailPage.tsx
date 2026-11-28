import { Chat } from '../components/chat/Chat'
import { ageFrom, formatShortDate } from '@nutri/nucleo/dates'
import { anamneseSections, inqueritoSections } from '@nutri/nucleo/metodologia/prontuario'
import { bodyIndexes } from '@nutri/nucleo/rules'
import { appointmentsFor } from '@nutri/nucleo/selectors'
import { formatNumber } from '@nutri/nucleo/text'
import { Activity, ArrowLeft, CalendarCheck, CalendarPlus, CircleCheck, Mail, Phone, Scale, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { AppointmentFormModal } from '../components/appointments/AppointmentFormModal'
import { AppointmentRow } from '../components/appointments/AppointmentRow'
import { EvolutionChart } from '../components/patients/EvolutionChart'
import { PatientFormModal } from '../components/patients/PatientFormModal'
import { patientStatusBadge } from '../components/patients/patientStatus'
import { AnswersTab } from '../components/prontuario/AnswersTab'
import { AppLogsTab } from '../components/prontuario/AppLogsTab'
import { DocumentList } from '../components/documentos/DocumentList'
import { PatientFinance } from '../components/financeiro/PatientFinance'
import { AnthropometryTab } from '../components/prontuario/AnthropometryTab'
import { BowelTab } from '../components/prontuario/BowelTab'
import { CadastroTab } from '../components/prontuario/CadastroTab'
import { DiaryTab } from '../components/prontuario/DiaryTab'
import { EvolutionTab } from '../components/prontuario/EvolutionTab'
import { ExamsTab } from '../components/prontuario/ExamsTab'
import { MetabolicTab } from '../components/prontuario/MetabolicTab'
import { PlanTab } from '../components/prontuario/PlanTab'
import { RecordForm } from '../components/prontuario/RecordForm'
import { WomanTab } from '../components/prontuario/WomanTab'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card, SectionCard, StatTile } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { useAppData } from '../data/store'

// Mesma ordem do menu que a Carolyne desenhou para o software.
const baseTabs = [
  { id: 'geral', label: 'Início' },
  { id: 'cadastro', label: 'Cadastro' },
  { id: 'anamnese', label: 'Anamnese' },
  { id: 'mulher', label: 'Saúde da Mulher' },
  { id: 'intestino', label: 'Intestino e Hidratação' },
  { id: 'mapa', label: 'Mapa Metabólico' },
  { id: 'antropometria', label: 'Antropometria' },
  { id: 'exames', label: 'Exames' },
  { id: 'arquivos', label: 'Arquivos' },
  { id: 'inquerito', label: 'Inquérito Alimentar' },
  { id: 'evolucao', label: 'Evolução' },
  { id: 'plano', label: 'Plano Alimentar' },
  { id: 'diario', label: 'Diário Alimentar' },
  { id: 'app', label: 'Registros do app' },
  { id: 'mensagens', label: 'Mensagens' },
  { id: 'consultas', label: 'Consultas' },
  { id: 'financeiro', label: 'Financeiro' },
]

export function PatientDetailPage() {
  const { id } = useParams()
  const { patients, appointments, updatePatient } = useAppData()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editOpen, setEditOpen] = useState(false)
  const [appointmentOpen, setAppointmentOpen] = useState(false)

  const patient = patients.find((p) => p.id === id)

  if (!patient) {
    return (
      <Card>
        <EmptyState title="Paciente não encontrada">
          <Link to="/pacientes" className="font-semibold text-brand-700 hover:underline">
            Voltar para a lista
          </Link>
        </EmptyState>
      </Card>
    )
  }

  const tabs = patient.answers ? [...baseTabs, { id: 'questionario', label: 'Questionário' }] : baseTabs
  const tab = tabs.some((t) => t.id === searchParams.get('aba')) ? searchParams.get('aba') : 'geral'

  // Mais recentes primeiro.
  const history = appointmentsFor(appointments, patient.id).reverse()
  const measurements = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))
  const withWeight = measurements.filter((m) => m.values.peso)
  const current = withWeight[0]
  const first = withWeight.at(-1)
  const weight = current?.values.peso
  const bmi = current ? bodyIndexes(current, patient.heightCm).imc : undefined
  const change = current && first && withWeight.length > 1 ? (current.values.peso as number) - (first.values.peso as number) : undefined
  const badge = patientStatusBadge[patient.status]

  const appointmentList =
    history.length > 0 ? (
      <ul className="grid gap-2 px-3 md:px-4">
        {history.map((appointment) => (
          <AppointmentRow key={appointment.id} appointment={appointment} showDate hidePatient />
        ))}
      </ul>
    ) : (
      <EmptyState title="Nenhuma consulta registrada" />
    )

  return (
    <>
      <Link to="/pacientes" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Pacientes
      </Link>

      {patient.status === 'pre-cadastro' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-warn-soft p-4 text-sm md:px-6">
          <p className="text-warn">
            <span className="font-bold">Pré-cadastro aguardando revisão. </span>
            Confira as respostas na aba Questionário e confirme para incluir nas pacientes ativas.
          </p>
          <Button onClick={() => updatePatient(patient.id, { status: 'ativo' })}>
            <CircleCheck className="size-4" aria-hidden />
            Confirmar cadastro
          </Button>
        </div>
      )}

      <Card className="mb-5 p-5 md:p-6">
        <header className="flex flex-wrap items-center gap-4 md:gap-5">
          <Avatar name={patient.name} large />
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{patient.name}</h1>
              <Badge tone={badge.tone}>{badge.label}</Badge>
            </div>
            <p className="mt-1 text-sm font-medium">
              {[patient.birthDate && `${ageFrom(patient.birthDate)} anos`, patient.goal].filter(Boolean).join(' · ')}
            </p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {patient.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5" aria-hidden />
                  {patient.phone}
                </span>
              )}
              {patient.email && (
                <a href={`mailto:${patient.email}`} className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Mail className="size-3.5" aria-hidden />
                  {patient.email}
                </a>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {patient.record['cadastro.emAndamento'] && (
              <Link to={`/pacientes/${patient.id}/cadastro?etapa=${patient.record['cadastro.emAndamento']}`} className={buttonClass('secondary')}>
                Continuar cadastro
              </Link>
            )}
            <Button onClick={() => setAppointmentOpen(true)}>
              <CalendarPlus className="size-4" aria-hidden />
              Agendar
            </Button>
          </div>
        </header>

        <div role="tablist" aria-label="Seções do prontuário" className="-mx-1 mt-5 flex flex-wrap gap-1 px-1 py-1">
          {tabs.map(({ id: tabId, label }) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={tab === tabId}
              onClick={() => setSearchParams({ aba: tabId }, { replace: true })}
              className={`h-9 shrink-0 cursor-pointer rounded-full px-3.5 text-sm font-semibold transition-colors ${
                tab === tabId ? 'bg-fill text-white' : 'text-muted hover:bg-canvas hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      {tab === 'geral' && (
        <>
          <section aria-label="Medidas atuais" className="mb-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
            <StatTile
              icon={Scale}
              tone="lime"
              label="Peso atual"
              value={weight ? `${formatNumber(weight)} kg` : '—'}
              hint={current ? `Em ${formatShortDate(current.date)}` : 'Sem medições'}
            />
            <StatTile
              icon={TrendingUp}
              tone="sky"
              label="Variação de peso"
              value={change !== undefined ? `${change > 0 ? '+' : change < 0 ? '−' : ''}${formatNumber(Math.abs(change))} kg` : '—'}
              hint={first && change !== undefined ? `Desde ${formatShortDate(first.date)}` : 'Precisa de 2 medições'}
            />
            <StatTile icon={Activity} tone="peach" label="IMC" value={bmi ? formatNumber(bmi) : '—'} hint={bmi ? 'Última avaliação' : 'Falta peso ou altura'} />
            <StatTile icon={CalendarCheck} tone="lilac" label="Consultas" value={history.filter((a) => a.status === 'concluida').length} hint="Concluídas" />
          </section>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <SectionCard title="Evolução do peso">
              <EvolutionChart measurements={patient.measurements} valueKey="peso" unit="kg" />
            </SectionCard>
            <SectionCard title="Observações">
              {patient.notes ? (
                <p className="px-5 pb-2 text-sm leading-relaxed whitespace-pre-line md:px-6">{patient.notes}</p>
              ) : (
                <EmptyState title="Nenhuma observação" />
              )}
            </SectionCard>
          </div>
        </>
      )}

      {tab === 'cadastro' && <CadastroTab patient={patient} onEdit={() => setEditOpen(true)} />}
      {tab === 'anamnese' && <RecordForm patient={patient} sections={anamneseSections} />}
      {tab === 'mulher' && <WomanTab patient={patient} />}
      {tab === 'intestino' && <BowelTab patient={patient} />}
      {tab === 'mapa' && <MetabolicTab patient={patient} />}
      {tab === 'antropometria' && <AnthropometryTab patient={patient} />}
      {tab === 'exames' && <ExamsTab patient={patient} />}
      {tab === 'inquerito' && <RecordForm patient={patient} sections={inqueritoSections} />}
      {tab === 'evolucao' && <EvolutionTab patient={patient} />}
      {tab === 'plano' && <PlanTab patient={patient} />}
      {tab === 'diario' && <DiaryTab patient={patient} />}
      {tab === 'app' && <AppLogsTab patient={patient} />}
      {tab === 'mensagens' && <Chat patientId={patient.id} as="nutricionista" otherName={patient.name.split(' ')[0]} heightClass="h-[60dvh]" />}
      {tab === 'arquivos' && (
        <SectionCard title="Exames e documentos (arquivos)">
          <div className="px-5 pb-3 md:px-6">
            <DocumentList patientId={patient.id} as="nutricionista" />
          </div>
        </SectionCard>
      )}
      {tab === 'financeiro' && <PatientFinance patientId={patient.id} />}
      {tab === 'consultas' && <SectionCard title="Consultas">{appointmentList}</SectionCard>}
      {tab === 'questionario' && <AnswersTab patient={patient} />}

      <PatientFormModal open={editOpen} onClose={() => setEditOpen(false)} patient={patient} />
      <AppointmentFormModal open={appointmentOpen} onClose={() => setAppointmentOpen(false)} defaultPatientId={patient.id} />
    </>
  )
}
