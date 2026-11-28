import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

// Confirmação antes de ações que apagam ou bloqueiam. Substitui a caixa padrão do navegador,
// que não segue o tema e não diz o que vai acontecer.

export interface ConfirmOptions {
  title: string
  /** O que acontece depois de confirmar. */
  message?: string
  confirmLabel: string
  /** Ação que apaga ou bloqueia: o botão fica vermelho. */
  danger?: boolean
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<Confirm | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  const confirm = useCallback<Confirm>((options) => new Promise((resolve) => setRequest({ ...options, resolve })), [])

  function finish(ok: boolean) {
    request?.resolve(ok)
    setRequest(null)
  }

  // Começa no Cancelar: apertar Enter sem querer não apaga nada.
  useEffect(() => {
    if (request) requestAnimationFrame(() => cancelRef.current?.focus())
  }, [request])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={request !== null} onClose={() => finish(false)} title={request?.title ?? ''}>
        {request?.message && <p className="text-sm text-muted">{request.message}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button ref={cancelRef} variant="secondary" onClick={() => finish(false)}>
            Cancelar
          </Button>
          <Button variant={request?.danger ? 'danger' : 'primary'} onClick={() => finish(true)}>
            {request?.confirmLabel}
          </Button>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  )
}

/** Abre a confirmação e devolve true se a pessoa confirmou. */
export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm precisa estar dentro de ConfirmProvider')
  return confirm
}
