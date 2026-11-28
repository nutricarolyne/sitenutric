import type { CSSProperties } from 'react'
import { Toaster } from 'sonner'
import { useTheme } from '../../lib/theme'

const colors = {
  '--normal-bg': 'var(--color-surface)',
  '--normal-text': 'var(--color-ink)',
  '--normal-border': 'var(--color-line)',
  '--border-radius': '1rem',
} as CSSProperties

/** Avisos curtos das ações do painel, como "Consulta agendada". */
export function AppToaster() {
  const { theme } = useTheme()
  return <Toaster theme={theme} position="top-right" duration={3000} containerAriaLabel="Avisos" style={colors} toastOptions={{ style: { fontFamily: 'var(--font-sans)' } }} />
}
