import type { Severity } from '@nutri/nucleo/rules'
import type { BadgeTone } from '../ui/Badge'

export const severityTone: Record<Severity, BadgeTone> = {
  none: 'neutral',
  good: 'good',
  attention: 'warn',
  high: 'warn',
  critical: 'danger',
}
