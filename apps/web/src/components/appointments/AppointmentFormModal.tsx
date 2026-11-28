import { formatTime, toDateInput } from '@nutri/nucleo/dates'
import { findConflict } from '@nutri/nucleo/selectors'
import type { AppointmentMode, AppointmentType } from '@nutri/nucleo/types'
import { parseISO } from 'date-fns'
import { TriangleAlert } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { Field, inputClass, textareaClass } from '../ui/Field'
import { Modal } from '../ui/Modal'

interface AppointmentFormModalProps {
  open: boolean
  onClose: () => void
  defaultDate?: Date
  defaultPatientId?: string
}

export function AppointmentFormModal({ open, onClose, defaultDate, defaultPatientId }: AppointmentFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Nova consulta">
      <AppointmentForm onClose={onClose} defaultDate={defaultDate} defaultPatientId={defaultPatientId} />
    </Modal>
  )
}

function AppointmentForm({
  onClose,
  defaultDate,
  defaultPatientId,
}: Omit<AppointmentFormModalProps, 'open'>) {
  const { patients, appointments, addAppointment } = useAppData()
  const [patientId, setPatientId] = useState(defaultPatientId ?? '')
  const [date, setDate] = useState(toDateInput(defaultDate ?? new Date()))
  const [time, setTime] = useState('09:00')
  const [durationMin, setDurationMin] = useState(60)
  const [type, setType] = useState<AppointmentType>('retorno')
  const [mode, setMode] = useState<AppointmentMode>('presencial')
  const [notes, setNotes] = useState('')

  const patientOptions = useMemo(
    () =>
      patients
        .filter((p) => p.status === 'ativo' || p.id === defaultPatientId)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [patients, defaultPatientId],
  )

  const start = date && time ? `${date}T${time}` : ''
  // Encaixes são comuns, então o conflito só avisa e não impede o agendamento.
  const conflict = start ? findConflict(appointments, parseISO(start), durationMin) : undefined
  const conflictPatient = conflict && patients.find((p) => p.id === conflict.patientId)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    addAppointment({ patientId, start, durationMin, type, mode, notes: notes.trim() || undefined })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
      <Field label="Paciente" className="col-span-2">
        <select required value={patientId} onChange={(e) => setPatientId(e.target.value)} className={inputClass}>
          <option value="" disabled>
            Selecione
          </option>
          {patientOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Data">
        <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Horário">
        <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Tipo">
        <select value={type} onChange={(e) => setType(e.target.value as AppointmentType)} className={inputClass}>
          <option value="retorno">Retorno</option>
          <option value="primeira">Primeira consulta</option>
        </select>
      </Field>
      <Field label="Duração">
        <select value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))} className={inputClass}>
          {[30, 45, 60, 90].map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} min
            </option>
          ))}
        </select>
      </Field>
      <Field label="Atendimento" className="col-span-2">
        <select value={mode} onChange={(e) => setMode(e.target.value as AppointmentMode)} className={inputClass}>
          <option value="presencial">Presencial</option>
          <option value="online">Online</option>
        </select>
      </Field>
      <Field label="Observações" className="col-span-2">
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={textareaClass} />
      </Field>
      {conflict && (
        <p role="status" className="col-span-2 flex items-start gap-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Esse horário coincide com a consulta de {conflictPatient?.name ?? 'outro paciente'} às {formatTime(conflict.start)}.
        </p>
      )}
      <div className="col-span-2 mt-1 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Voltar
        </Button>
        <Button type="submit">Agendar</Button>
      </div>
    </form>
  )
}
