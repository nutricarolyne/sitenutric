import { formatDate, formatTime } from '@nutri/nucleo/dates'
import { appointmentsOnDay } from '@nutri/nucleo/selectors'
import { pluralize } from '@nutri/nucleo/text'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  isToday,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AppointmentFormModal } from '../components/appointments/AppointmentFormModal'
import { AppointmentRow } from '../components/appointments/AppointmentRow'
import { Button, buttonClass } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MAX_CHIPS = 3

export function CalendarPage() {
  const { patients, appointments } = useAppData()
  const [searchParams] = useSearchParams()
  // ?dia=yyyy-MM-dd abre o calendário nesse dia (vem da faixa da semana na home).
  const [selected, setSelected] = useState(() => {
    const fromUrl = parseISO(searchParams.get('dia') ?? '')
    return isValid(fromUrl) ? fromUrl : new Date()
  })
  const [month, setMonth] = useState(() => startOfMonth(selected))
  const [formOpen, setFormOpen] = useState(false)

  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) })
  const selectedAppointments = appointmentsOnDay(appointments, selected)

  const firstName = (patientId: string) => patients.find((p) => p.id === patientId)?.name.split(' ')[0] ?? ''

  function goToday() {
    const today = new Date()
    setMonth(startOfMonth(today))
    setSelected(today)
  }

  function selectDay(day: Date) {
    setSelected(day)
    if (!isSameMonth(day, month)) setMonth(startOfMonth(day))
  }

  return (
    <>
      <PageHeader
        title="Calendário"
        actions={
          <>
            <Link to="/calendario/horarios" className={buttonClass('secondary')}>
              <Clock className="size-4" aria-hidden />
              Horários de atendimento
            </Link>
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="size-4" aria-hidden />
              Nova consulta
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-3 md:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 px-1">
            <h2 className="text-lg font-bold tracking-tight first-letter:uppercase" aria-live="polite">
              {formatDate(month, "MMMM 'de' yyyy")}
            </h2>
            <div className="flex items-center gap-1">
              <Button variant="secondary" size="sm" onClick={goToday}>
                Hoje
              </Button>
              <Button variant="ghost" size="sm" aria-label="Mês anterior" onClick={() => setMonth(addMonths(month, -1))}>
                <ChevronLeft className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" size="sm" aria-label="Próximo mês" onClick={() => setMonth(addMonths(month, 1))}>
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-xs font-semibold text-muted">
            {weekDays.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dayAppointments = appointmentsOnDay(appointments, day).filter((a) => a.status !== 'cancelada')
              const isSelected = isSameDay(day, selected)
              const inMonth = isSameMonth(day, month)
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => selectDay(day)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDate(day, "d 'de' MMMM")}, ${pluralize(dayAppointments.length, 'consulta', 'consultas')}`}
                  className={`flex h-14 cursor-pointer flex-col gap-1 rounded-xl p-1 text-left align-top transition-colors sm:h-32 sm:p-1.5 ${
                    isSelected ? 'bg-brand-50 ring-2 ring-brand-700 ring-inset' : inMonth ? 'bg-canvas/60 hover:bg-brand-50' : 'text-muted/70 hover:bg-canvas'
                  }`}
                >
                  <span
                    className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                      isToday(day) ? 'bg-fill text-lime' : ''
                    }`}
                  >
                    {formatDate(day, 'd')}
                  </span>

                  {/* Celular: só a quantidade. A partir de sm: horário e nome. */}
                  {dayAppointments.length > 0 && (
                    <span className="px-1 text-[11px] font-bold text-brand-700 sm:hidden">{dayAppointments.length}</span>
                  )}
                  <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                    {dayAppointments.slice(0, MAX_CHIPS).map((a) => (
                      <span
                        key={a.id}
                        className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                          a.status === 'concluida' ? 'bg-neutral-soft text-muted' : 'bg-brand-100 text-brand-900'
                        }`}
                      >
                        <span className="tabular-nums">{formatTime(a.start)}</span> {firstName(a.patientId)}
                      </span>
                    ))}
                    {dayAppointments.length > MAX_CHIPS && (
                      <span className="px-1 text-[11px] font-semibold text-muted">+{dayAppointments.length - MAX_CHIPS} mais</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </Card>

        <SectionCard title={formatDate(selected, "EEEE, d 'de' MMMM").replace(/^./, (c) => c.toUpperCase())}>
          {selectedAppointments.length > 0 ? (
            <ul className="grid gap-2 px-3">
              {selectedAppointments.map((appointment) => (
                <AppointmentRow key={appointment.id} appointment={appointment} />
              ))}
            </ul>
          ) : (
            <EmptyState title="Nenhuma consulta neste dia" />
          )}
        </SectionCard>
      </div>

      <AppointmentFormModal open={formOpen} onClose={() => setFormOpen(false)} defaultDate={selected} />
    </>
  )
}
