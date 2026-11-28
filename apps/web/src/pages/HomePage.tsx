import { formatDate, formatDayMonth, formatLongDate, formatShortDate, formatTime, greetingFor, toDateInput } from '@nutri/nucleo/dates'
import { appointmentsOnDay, patientsWithoutReturn, upcomingAppointments } from '@nutri/nucleo/selectors'
import { pluralize } from '@nutri/nucleo/text'
import type { Appointment } from '@nutri/nucleo/types'
import {
  addDays,
  eachDayOfInterval,
  endOfWeek,
  isSameDay,
  isToday,
  isTomorrow,
  parseISO,
  startOfWeek,
} from 'date-fns'
import { CalendarCheck, CalendarDays, CircleDashed, ClipboardList, Clock, MapPin, Plus, UserRoundX, Users, Video } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { AppointmentFormModal } from '../components/appointments/AppointmentFormModal'
import { appointmentTypeLabel, AppointmentRow } from '../components/appointments/AppointmentRow'
import { Avatar } from '../components/ui/Avatar'
import { Button, buttonClass } from '../components/ui/Button'
import { SectionCard, StatTile } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../data/auth'
import { useProfile } from '../data/profile'
import { useAppData } from '../data/store'

export function HomePage() {
  const { patients, appointments } = useAppData()
  const { account } = useAuth()
  const profile = useProfile(account?.id)
  const [formOpen, setFormOpen] = useState(false)
  const [returnPatientId, setReturnPatientId] = useState<string>()
  const now = new Date()

  const today = appointmentsOnDay(appointments, now)
  const todayCount = today.filter((a) => a.status !== 'cancelada').length
  const upcoming = upcomingAppointments(appointments, now)
  const remainingToday = upcoming.filter((a) => isSameDay(parseISO(a.start), now)).length
  const toConfirm = upcoming.filter((a) => a.status === 'agendada' && parseISO(a.start) <= addDays(now, 7))
  const requests = upcoming.filter((a) => a.status === 'solicitada')
  const activePatients = patients.filter((p) => p.status === 'ativo').length
  const withoutReturn = patientsWithoutReturn(patients, appointments, now)
  const preRegistrations = patients.filter((p) => p.status === 'pre-cadastro')

  function openForm(patientId?: string) {
    setReturnPatientId(patientId)
    setFormOpen(true)
  }

  return (
    <>
      <PageHeader
        title={`${greetingFor(now)}, ${profile.shortName}`}
        subtitle={formatLongDate(now)}
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="size-4" aria-hidden />
            Nova consulta
          </Button>
        }
      />

      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <NextAppointmentCard appointment={upcoming[0]} />
        <section aria-label="Resumo" className="grid grid-cols-2 gap-5">
          <StatTile
            icon={Clock}
            tone="lime"
            label="Consultas hoje"
            value={todayCount}
            hint={remainingToday > 0 ? `Faltam ${remainingToday}` : 'Nenhuma pendente'}
          />
          <StatTile icon={CircleDashed} tone="peach" label="A confirmar" value={toConfirm.length} hint="Nos próximos 7 dias" />
          <StatTile
            icon={Users}
            tone="sky"
            label="Pacientes ativos"
            value={activePatients}
            hint={`De ${pluralize(patients.length, 'cadastro', 'cadastros')}`}
          />
          <StatTile icon={UserRoundX} tone="lilac" label="Sem retorno" value={withoutReturn.length} hint="Ativos sem consulta futura" />
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid gap-5">
          <SectionCard
            title="Agenda de hoje"
            icon={CalendarDays}
            action={
              <Link to="/calendario" className="text-sm font-semibold text-brand-700 hover:underline">
                Ver calendário
              </Link>
            }
          >
            {today.length > 0 ? (
              <ul className="grid gap-2 px-3 md:px-4">
                {today.map((appointment) => (
                  <AppointmentRow key={appointment.id} appointment={appointment} />
                ))}
              </ul>
            ) : (
              <EmptyState title="Nenhuma consulta hoje" />
            )}
          </SectionCard>

          <SectionCard title="A confirmar" icon={CircleDashed}>
            {toConfirm.length > 0 ? (
              <ul className="grid gap-2 px-3 md:px-4">
                {toConfirm.map((appointment) => (
                  <AppointmentRow key={appointment.id} appointment={appointment} showDate />
                ))}
              </ul>
            ) : (
              <EmptyState title="Tudo confirmado nos próximos 7 dias" />
            )}
          </SectionCard>
        </div>

        <div className="grid gap-5">
          {requests.length > 0 && (
            <SectionCard title="Pedidos de consulta" icon={CalendarDays}>
              <p className="px-5 pb-2 text-sm text-muted md:px-6">Pedidos feitos pelas pacientes no app. Aceite ou recuse.</p>
              <ul className="grid gap-2 px-3 md:px-4">
                {requests.map((appointment) => (
                  <AppointmentRow key={appointment.id} appointment={appointment} showDate />
                ))}
              </ul>
            </SectionCard>
          )}
          {preRegistrations.length > 0 && (
            <SectionCard title="Pré-cadastros para revisar" icon={ClipboardList}>
              <ul className="grid gap-1 px-3">
                {preRegistrations.map((patient) => (
                  <li key={patient.id} className="flex items-center gap-3 rounded-2xl p-2">
                    <Avatar name={patient.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{patient.name}</p>
                      <p className="truncate text-xs text-muted">{patient.goal ?? 'Questionário respondido'}</p>
                    </div>
                    <Link to={`/pacientes/${patient.id}?aba=questionario`} className={buttonClass('secondary', 'sm')}>
                      Revisar
                    </Link>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}

          <WeekStrip appointments={appointments} now={now} />

          <SectionCard title="Sem retorno marcado" icon={UserRoundX}>
            {withoutReturn.length > 0 ? (
              <ul className="grid gap-1 px-3">
                {withoutReturn.map(({ patient, lastVisit }) => (
                  <li key={patient.id} className="flex items-center gap-3 rounded-2xl p-2">
                    <Avatar name={patient.name} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/pacientes/${patient.id}`} className="block truncate text-sm font-bold hover:underline">
                        {patient.name}
                      </Link>
                      <p className="truncate text-xs text-muted">
                        {lastVisit ? `Última: ${formatShortDate(lastVisit.start)}` : 'Ainda sem consultas'}
                      </p>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => openForm(patient.id)}>
                      Agendar
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Todos os pacientes ativos têm retorno marcado" />
            )}
          </SectionCard>
        </div>
      </div>

      <AppointmentFormModal open={formOpen} onClose={() => setFormOpen(false)} defaultPatientId={returnPatientId} />
    </>
  )
}

function relativeDay(start: string) {
  const date = parseISO(start)
  if (isToday(date)) return 'Hoje'
  if (isTomorrow(date)) return 'Amanhã'
  return formatDayMonth(date)
}

function NextAppointmentCard({ appointment }: { appointment?: Appointment }) {
  const { patients, setAppointmentStatus } = useAppData()
  const patient = appointment && patients.find((p) => p.id === appointment.patientId)

  return (
    <section className="relative flex min-h-56 flex-col overflow-hidden rounded-3xl bg-linear-135 from-fill to-fill-hover p-6 text-white shadow-card md:p-7">
      {/* Círculos decorativos. */}
      <span aria-hidden className="absolute -top-16 -right-16 size-56 rounded-full bg-white/[0.07]" />
      <span aria-hidden className="absolute -right-4 -bottom-20 size-44 rounded-full bg-lime/15" />

      <div className="relative flex flex-1 flex-col">
        <p className="text-sm font-semibold text-lime">Próxima consulta</p>
        {appointment && patient ? (
          <>
            <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums first-letter:uppercase">
              {relativeDay(appointment.start)}, {formatTime(appointment.start)}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <Avatar name={patient.name} />
              <div className="min-w-0">
                <p className="truncate font-bold">{patient.name}</p>
                <p className="flex items-center gap-1.5 truncate text-xs text-white/75">
                  {appointment.mode === 'online' ? (
                    <Video className="size-3.5 shrink-0" aria-hidden />
                  ) : (
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                  )}
                  {appointmentTypeLabel[appointment.type]} · {appointment.durationMin} min
                </p>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
              <Link to={`/pacientes/${patient.id}`} className={buttonClass('lime')}>
                Abrir ficha
              </Link>
              {appointment.status === 'agendada' ? (
                <button
                  type="button"
                  onClick={() => setAppointmentStatus(appointment.id, 'confirmada')}
                  className="h-11 cursor-pointer rounded-xl px-5 text-sm font-semibold text-white ring-1 ring-white/30 ring-inset hover:bg-white/10"
                >
                  Confirmar
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2 text-sm font-semibold text-white/85">
                  <CalendarCheck className="size-4" aria-hidden />
                  Confirmada
                </span>
              )}
            </div>
          </>
        ) : (
          <p className="mt-3 text-2xl font-bold tracking-tight">Nenhuma consulta agendada</p>
        )}
      </div>
    </section>
  )
}

function WeekStrip({ appointments, now }: { appointments: Appointment[]; now: Date }) {
  const days = eachDayOfInterval({ start: startOfWeek(now), end: endOfWeek(now) })

  return (
    <SectionCard title="Esta semana">
      <div className="grid grid-cols-7 gap-1 px-3">
        {days.map((day) => {
          const count = appointmentsOnDay(appointments, day).filter((a) => a.status !== 'cancelada').length
          const current = isSameDay(day, now)
          return (
            <Link
              key={day.toISOString()}
              to={`/calendario?dia=${toDateInput(day)}`}
              aria-label={`${formatDate(day, "EEEE, d 'de' MMMM")}: ${pluralize(count, 'consulta', 'consultas')}`}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-center transition-colors ${
                current ? 'bg-fill text-white' : 'hover:bg-canvas'
              }`}
            >
              <span className={`text-[11px] font-semibold uppercase ${current ? 'text-lime' : 'text-muted'}`}>
                {formatDate(day, 'EEEEE')}
              </span>
              <span className="text-sm font-bold tabular-nums">{formatDate(day, 'd')}</span>
              <span className={`text-[11px] font-semibold tabular-nums ${current ? 'text-white/80' : 'text-muted'}`}>
                {count > 0 ? count : '·'}
              </span>
            </Link>
          )
        })}
      </div>
    </SectionCard>
  )
}
