// Datas em português do Brasil: formatos de exibição, idade e saudação do dia.
import { differenceInMonths, differenceInYears, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function formatDate(value: Date | string, pattern: string) {
  const date = typeof value === 'string' ? parseISO(value) : value
  return format(date, pattern, { locale: ptBR })
}

export const formatTime = (value: Date | string) => formatDate(value, 'HH:mm')
export const formatShortDate = (value: Date | string) => formatDate(value, 'dd/MM/yyyy')
export const formatDayMonth = (value: Date | string) => formatDate(value, "EEE, d 'de' MMM")
export const formatLongDate = (value: Date | string) => formatDate(value, "EEEE, d 'de' MMMM")

/** Formato usado nos campos `<input type="date">`. */
export const toDateInput = (value: Date) => format(value, 'yyyy-MM-dd')

export function ageFrom(birthDate: string, now = new Date()) {
  return differenceInYears(now, parseISO(birthDate))
}

/** Tempo desde um mês no formato yyyy-MM, como o Google mostra nas avaliações. */
export function timeAgo(month: string, now = new Date()) {
  const months = differenceInMonths(now, parseISO(`${month}-01`))
  if (months < 1) return 'este mês'
  if (months === 1) return 'um mês atrás'
  if (months < 12) return `${months} meses atrás`
  const years = Math.floor(months / 12)
  return years === 1 ? 'um ano atrás' : `${years} anos atrás`
}

export function greetingFor(now = new Date()) {
  const hour = now.getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}
