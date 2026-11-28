import { Ellipsis, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

// Menu de ações de uma linha de lista. Ação indisponível continua visível, desabilitada,
// com o motivo ao passar o mouse e para leitores de tela.

export interface RowMenuItem {
  label: string
  icon?: LucideIcon
  onSelect: () => void
  /** Preenchido quando a ação não pode ser usada agora. */
  disabledReason?: string
  danger?: boolean
}

export function RowMenu({ label, items }: { label: string; items: RowMenuItem[] }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  const itemButtons = () => [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])]

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  // Abre já no primeiro item e fecha ao clicar fora.
  useEffect(() => {
    if (!open) return
    itemButtons()[0]?.focus()
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function handleKeyDown(event: KeyboardEvent) {
    const buttons = itemButtons()
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      buttons[(index + step + buttons.length) % buttons.length]?.focus()
    } else if (event.key === 'Tab') {
      close(false)
    }
  }

  return (
    <div ref={rootRef} className="relative" onKeyDown={open ? handleKeyDown : undefined}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted ring-1 ring-line ring-inset transition-colors hover:bg-brand-50 hover:text-ink"
      >
        <Ellipsis className="size-4" aria-hidden />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label={label} className="absolute top-full right-0 z-20 mt-1 min-w-52 rounded-xl bg-surface p-1 shadow-card ring-1 ring-line">
          {items.map(({ label: itemLabel, icon: Icon, onSelect, disabledReason, danger }) => (
            <button
              key={itemLabel}
              type="button"
              role="menuitem"
              aria-disabled={disabledReason ? true : undefined}
              title={disabledReason}
              onClick={() => {
                if (disabledReason) return
                close()
                onSelect()
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                disabledReason ? 'cursor-not-allowed text-muted opacity-60' : `cursor-pointer hover:bg-canvas ${danger ? 'text-danger' : 'text-ink'}`
              }`}
            >
              {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
              {itemLabel}
              {disabledReason && <span className="sr-only">. {disabledReason}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
