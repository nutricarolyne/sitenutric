import { createContext, useContext, type ReactNode } from 'react'
import { Link } from 'react-router'

export type LegalDoc = 'termos' | 'privacidade'

/** Dentro da janela dos termos: troca o texto mostrado sem fechar a janela. */
export const LegalSwitchContext = createContext<((doc: LegalDoc) => void) | null>(null)

/**
 * Link entre os textos legais (ex.: "política de privacidade" dentro dos termos).
 * Na janela, troca o texto; na página, vai para o endereço da outra página.
 */
export function LegalLink({ doc, className, children }: { doc: LegalDoc; className?: string; children: ReactNode }) {
  const trocar = useContext(LegalSwitchContext)
  if (trocar) {
    return (
      <button type="button" onClick={() => trocar(doc)} className={`cursor-pointer ${className ?? ''}`}>
        {children}
      </button>
    )
  }
  return (
    <Link to={`/${doc}`} className={className}>
      {children}
    </Link>
  )
}
