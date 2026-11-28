import type { PatientStatus } from '@nutri/nucleo/types'
import type { BadgeTone } from '../ui/Badge'

/** Texto e cor de cada situação da paciente. Todas as telas usam este mapa, para não se contradizerem. */
export const patientStatusBadge: Record<PatientStatus, { tone: BadgeTone; label: string }> = {
  'pre-cadastro': { tone: 'warn', label: 'Pré-cadastro' },
  ativo: { tone: 'good', label: 'Ativa' },
  inativo: { tone: 'neutral', label: 'Inativa' },
}
