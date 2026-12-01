import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** wide: janela maior, para foto e tabela. */
  size?: 'normal' | 'wide'
  /** false: sem o X e sem fechar com Esc (a janela só sai quando a tarefa termina). */
  dismissible?: boolean
}

export function Modal({ open, onClose, title, children, size = 'normal', dismissible = true }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // A janela prende o foco enquanto aberta, fecha com Esc e devolve o foco a quem a abriu.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      opener?.focus()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(event) => !dismissible && event.preventDefault()}
      aria-label={title}
      className={`m-auto w-[calc(100%-2rem)] rounded-3xl bg-surface text-ink shadow-xl ${size === 'wide' ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      {/* Só monta o conteúdo aberto, assim o formulário sempre começa limpo. */}
      {open && (
        <div className="p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            {dismissible && (
              <Button variant="ghost" size="sm" onClick={onClose} aria-label="Fechar">
                <X className="size-4" aria-hidden />
              </Button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
