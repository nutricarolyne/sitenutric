import { formatDate, formatTime } from '@nutri/nucleo/dates'
import { feriadoEm } from '@nutri/nucleo/feriados'
import { dayKey } from '@nutri/nucleo/paciente'
import { appointmentsOnDay } from '@nutri/nucleo/selectors'
import { pluralize } from '@nutri/nucleo/text'
import {
  addMonths,
  addWeeks,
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
type Visao = 'mes' | 'semana'

export function CalendarPage() {
  const { patients, appointments, settings } = useAppData()
  const [searchParams] = useSearchParams()
  // ?dia=yyyy-MM-dd abre o calendário nesse dia (vem da faixa da semana na home).
  const [selected, setSelected] = useState(() => {
    const fromUrl = parseISO(searchParams.get('dia') ?? '')
    return isValid(fromUrl) ? fromUrl : new Date()
  })
  const [month, setMonth] = useState(() => startOfMonth(selected))
  const [formOpen, setFormOpen] = useState(false)
  const [visao, setVisao] = useState<Visao>(() => (window.matchMedia?.('(max-width: 639px)').matches ? 'semana' : 'mes'))

  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) })
  const weekDaysList = eachDayOfInterval({ start: startOfWeek(selected), end: endOfWeek(selected) })
  // Feriado nacional ou dia que ela fechou em "Horários de atendimento".
  const fechado = (day: Date) => {
    const key = dayKey(day)
    if (settings.agenda.blocked.includes(key)) return 'Dia fechado'
    return feriadoEm(key)
  }
  const ativas = (day: Date) => appointmentsOnDay(appointments, day).filter((a) => a.status !== 'cancelada')
  const titulo =
    visao === 'mes'
      ? formatDate(month, "MMMM 'de' yyyy")
      : isSameMonth(weekDaysList[0], weekDaysList[6])
        ? `${formatDate(weekDaysList[0], 'd')} a ${formatDate(weekDaysList[6], "d 'de' MMMM")}`
        : `${formatDate(weekDaysList[0], "d 'de' MMM")} a ${formatDate(weekDaysList[6], "d 'de' MMM")}`

  function andar(passo: number) {
    if (visao === 'mes') return setMonth(addMonths(month, passo))
    const next = addWeeks(selected, passo)
    setSelected(next)
    setMonth(startOfMonth(next))
  }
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
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="min-w-0 text-lg font-bold tracking-tight first-letter:uppercase" aria-live="polite">
              {titulo}
            </h2>
            <div className="flex items-center gap-1">
              <div role="group" aria-label="Visão" className="mr-1 inline-flex rounded-full bg-canvas p-0.5">
                {(['mes', 'semana'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={visao === v}
                    onClick={() => setVisao(v)}
                    className={`h-8 cursor-pointer rounded-full px-3 text-xs font-semibold ${visao === v ? 'bg-surface text-ink shadow-card' : 'text-muted hover:text-ink'}`}
                  >
                    {v === 'mes' ? 'Mês' : 'Semana'}
                  </button>
                ))}
              </div>
              <Button variant="secondary" size="sm" onClick={goToday}>
                Hoje
              </Button>
              <Button variant="ghost" size="sm" aria-label={visao === 'mes' ? 'Mês anterior' : 'Semana anterior'} onClick={() => andar(-1)}>
                <ChevronLeft className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" size="sm" aria-label={visao === 'mes' ? 'Próximo mês' : 'Próxima semana'} onClick={() => andar(1)}>
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>

          {visao === 'mes' ? (
            <>
              <div className="mb-1 grid grid-cols-7 text-center text-xs font-semibold text-muted">
                {weekDays.map((day) => (
                  <div key={day} className="py-2">
                    {day}
                  </div>
                ))}
              </div>
    
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const dayAppointments = ativas(day)
                  const motivo = fechado(day)
                  const isSelected = isSameDay(day, selected)
                  const inMonth = isSameMonth(day, month)
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => selectDay(day)}
                      aria-pressed={isSelected}
                      aria-label={`${formatDate(day, "d 'de' MMMM")}, ${pluralize(dayAppointments.length, 'consulta', 'consultas')}${motivo ? `, ${motivo}` : ''}`}
                      title={motivo}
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
                      {motivo && inMonth && <span className="hidden truncate px-1 text-[10px] font-semibold text-warn sm:block">{motivo}</span>}
                      {motivo && inMonth && <span aria-hidden className="mx-1 size-1.5 rounded-full bg-warn sm:hidden" />}
    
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
                            <span className="tabular-nums">{formatTime(a.start)}</span>
                            {/* O nome só cabe em tela bem larga; o horário sempre aparece, e o dia escolhido mostra tudo ao lado. */}
                            <span className="hidden 2xl:inline"> {firstName(a.patientId)}</span>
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
            </>
          ) : (
            <ol className="grid gap-2 2xl:grid-cols-7 2xl:gap-1">
              {weekDaysList.map((day) => {
                const lista = ativas(day)
                const motivo = fechado(day)
                const isSelected = isSameDay(day, selected)
                return (
                  <li key={day.toISOString()} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelected(day)}
                      aria-pressed={isSelected}
                      className={`flex w-full cursor-pointer flex-col gap-1.5 rounded-2xl p-2.5 text-left transition-colors 2xl:min-h-72 ${
                        isSelected ? 'bg-brand-50 ring-2 ring-brand-700 ring-inset' : 'bg-canvas/60 hover:bg-brand-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 2xl:flex-col 2xl:items-start 2xl:gap-0.5">
                        <span className="text-xs font-semibold text-muted uppercase">{weekDays[day.getDay()]}</span>
                        <span className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-bold tabular-nums ${isToday(day) ? 'bg-fill text-lime' : ''}`}>{formatDate(day, 'd')}</span>
                        {motivo && <span className="truncate text-[11px] font-semibold text-warn">{motivo}</span>}
                      </span>
                      {lista.length === 0 && !motivo && <span className="text-xs text-muted 2xl:hidden">{settings.agenda.days.includes(day.getDay()) ? 'Livre' : 'Sem atendimento'}</span>}
                      {lista.map((a) => (
                        <span
                          key={a.id}
                          className={`block truncate rounded-lg px-2 py-1 text-xs font-semibold ${
                            a.status === 'concluida' ? 'bg-neutral-soft text-muted' : a.status === 'solicitada' ? 'bg-warn-soft text-warn' : 'bg-brand-100 text-brand-900'
                          }`}
                        >
                          <span className="tabular-nums">{formatTime(a.start)}</span>
                          <span className="font-medium 2xl:block 2xl:truncate"> {firstName(a.patientId)}</span>
                        </span>
                      ))}
                    </button>
                  </li>
                )
              })}
            </ol>
          )}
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
