import { formatDayMonth, formatTime } from '@nutri/nucleo/dates'
import type { Appointment, AppointmentStatus, AppointmentType } from '@nutri/nucleo/types'
import { BellRing, Check, CheckCheck, CircleDashed, CircleX, MapPin, Undo2, Video, X, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useAppData } from '../../data/store'
import { Avatar } from '../ui/Avatar'
import { Badge, type BadgeTone } from '../ui/Badge'
import { Button } from '../ui/Button'

const statusInfo: Record<AppointmentStatus, { label: string; tone: BadgeTone; icon: LucideIcon }> = {
  solicitada: { label: 'Pedido da paciente', tone: 'warn', icon: BellRing },
  agendada: { label: 'A confirmar', tone: 'warn', icon: CircleDashed },
  confirmada: { label: 'Confirmada', tone: 'good', icon: Check },
  concluida: { label: 'Concluída', tone: 'neutral', icon: CheckCheck },
  cancelada: { label: 'Cancelada', tone: 'danger', icon: CircleX },
}

export const appointmentTypeLabel: Record<AppointmentType, string> = {
  primeira: 'Primeira consulta',
  retorno: 'Retorno',
}

interface AppointmentRowProps {
  appointment: Appointment
  /** Mostra a data além do horário, para listas com mais de um dia. */
  showDate?: boolean
  /** Na ficha do paciente o nome seria repetitivo. */
  hidePatient?: boolean
}

export function AppointmentRow({ appointment, showDate = false, hidePatient = false }: AppointmentRowProps) {
  const { patients, setAppointmentStatus } = useAppData()
  const patient = patients.find((p) => p.id === appointment.patientId)
  const status = statusInfo[appointment.status]
  const ModeIcon = appointment.mode === 'online' ? Video : MapPin
  const isOpen = appointment.status === 'solicitada' || appointment.status === 'agendada' || appointment.status === 'confirmada'
  const details = `${appointmentTypeLabel[appointment.type]} · ${appointment.mode === 'online' ? 'Online' : 'Presencial'}`

  return (
    <li className="flex items-start gap-3 rounded-2xl bg-canvas/70 p-3 md:gap-4">
      <div className="w-12 shrink-0 pt-0.5 text-center">
        <p className="text-sm font-bold tabular-nums">{formatTime(appointment.start)}</p>
        <p className="text-[11px] text-muted">{appointment.durationMin} min</p>
      </div>
      {!hidePatient && patient && (
        <span className="hidden sm:inline-flex">
          <Avatar name={patient.name} />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-44">
          {showDate && <p className="text-xs font-semibold text-muted first-letter:uppercase">{formatDayMonth(appointment.start)}</p>}
          {!hidePatient && patient && (
            <Link to={`/pacientes/${patient.id}`} className="block truncate text-sm font-bold hover:underline">
              {patient.name}
            </Link>
          )}
          <p className="flex items-center gap-1 text-xs text-muted">
            <ModeIcon className="size-3 shrink-0" aria-hidden />
            <span className="truncate">{details}</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge tone={status.tone} icon={status.icon}>
            {status.label}
          </Badge>
          {appointment.status === 'solicitada' && (
            <Button variant="secondary" size="sm" onClick={() => setAppointmentStatus(appointment.id, 'agendada')}>
              Aceitar pedido
            </Button>
          )}
          {appointment.status === 'agendada' && (
            <Button variant="secondary" size="sm" onClick={() => setAppointmentStatus(appointment.id, 'confirmada')}>
              Confirmar
            </Button>
          )}
          {appointment.status === 'confirmada' && (
            <Button variant="secondary" size="sm" onClick={() => setAppointmentStatus(appointment.id, 'concluida')}>
              Concluir
            </Button>
          )}
          {isOpen ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Cancelar consulta das ${formatTime(appointment.start)}`}
              title="Cancelar consulta"
              onClick={() => setAppointmentStatus(appointment.id, 'cancelada')}
            >
              <X className="size-4" aria-hidden />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Reabrir consulta das ${formatTime(appointment.start)}`}
              title="Reabrir consulta"
              onClick={() => setAppointmentStatus(appointment.id, 'agendada')}
            >
              <Undo2 className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </li>
  )
}
