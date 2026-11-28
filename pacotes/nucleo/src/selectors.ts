// Consultas da agenda: do dia, próximas, última concluída e choque de horário.
import { addMinutes, areIntervalsOverlapping, compareAsc, isSameDay, parseISO } from 'date-fns'
import type { Appointment, Patient } from './types'

/** Ocupa o horário: pedido, agendada ou confirmada. */
const isOpen = (a: Appointment) => a.status === 'solicitada' || a.status === 'agendada' || a.status === 'confirmada'
const byStart = (a: Appointment, b: Appointment) => compareAsc(parseISO(a.start), parseISO(b.start))

export function appointmentsOnDay(appointments: Appointment[], day: Date) {
  return appointments.filter((a) => isSameDay(parseISO(a.start), day)).sort(byStart)
}

export function upcomingAppointments(appointments: Appointment[], now: Date) {
  return appointments.filter((a) => isOpen(a) && parseISO(a.start) >= now).sort(byStart)
}

export function nextAppointmentFor(appointments: Appointment[], patientId: string, now: Date) {
  return upcomingAppointments(appointments, now).find((a) => a.patientId === patientId)
}

export function lastCompletedFor(appointments: Appointment[], patientId: string) {
  return appointments
    .filter((a) => a.patientId === patientId && a.status === 'concluida')
    .sort(byStart)
    .at(-1)
}

export function appointmentsFor(appointments: Appointment[], patientId: string) {
  return appointments.filter((a) => a.patientId === patientId).sort(byStart)
}

/** Pacientes ativos sem consulta futura, começando por quem está há mais tempo sem vir. */
export function patientsWithoutReturn(patients: Patient[], appointments: Appointment[], now: Date) {
  return patients
    .filter((p) => p.status === 'ativo' && !nextAppointmentFor(appointments, p.id, now))
    .map((patient) => ({ patient, lastVisit: lastCompletedFor(appointments, patient.id) }))
    .sort((a, b) => (a.lastVisit?.start ?? '').localeCompare(b.lastVisit?.start ?? ''))
}

export function findConflict(appointments: Appointment[], start: Date, durationMin: number) {
  const range = { start, end: addMinutes(start, durationMin) }
  return appointments.find((a) => {
    if (a.status === 'cancelada') return false
    const otherStart = parseISO(a.start)
    return areIntervalsOverlapping(range, { start: otherStart, end: addMinutes(otherStart, a.durationMin) })
  })
}
