import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PRIVACY_UPDATED, PrivacyContent } from '../../pages/PrivacyPage'
import { TERMS_UPDATED, TermsContent } from '../../pages/TermsPage'
import { Modal } from '../ui/Modal'
import { LegalSwitchContext, type LegalDoc } from './LegalLink'

const textos: Record<LegalDoc, { title: string; updatedAt: string; Content: () => ReactNode }> = {
  termos: { title: 'Termos e condições', updatedAt: TERMS_UPDATED, Content: TermsContent },
  privacidade: { title: 'Política de privacidade', updatedAt: PRIVACY_UPDATED, Content: PrivacyContent },
}

/**
 * Termos ou privacidade numa janela por cima da tela (login, cadastro, finalizar cadastro).
 * A pessoa lê sem sair do que estava preenchendo; no app, também não abre o navegador.
 */
export function LegalButton({ doc, className, children }: { doc: LegalDoc; className?: string; children: ReactNode }) {
  const [aberto, setAberto] = useState<LegalDoc | null>(null)
  const texto = aberto ? textos[aberto] : null

  return (
    <>
      <button type="button" onClick={() => setAberto(doc)} className={`cursor-pointer ${className ?? ''}`}>
        {children}
      </button>
      {/* Fora da árvore: o botão costuma ficar dentro do <label> do aceite, e um clique no texto marcaria a caixa. */}
      {createPortal(
        <Modal open={texto !== null} onClose={() => setAberto(null)} title={texto?.title ?? ''} size="wide">
          {texto && (
            <LegalSwitchContext.Provider value={setAberto}>
              <p className="-mt-3 mb-4 text-sm text-muted">Atualizado em {texto.updatedAt}</p>
              <div className="grid max-h-[65dvh] gap-6 overflow-y-auto pr-1 text-[0.95rem] leading-relaxed [&_h2]:text-xl [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
                <texto.Content />
              </div>
            </LegalSwitchContext.Provider>
          )}
        </Modal>,
        document.body,
      )}
    </>
  )
}
