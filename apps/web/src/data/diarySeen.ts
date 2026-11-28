import { useSyncExternalStore } from 'react'
import { onOtherTabChange, readItem, writeItem } from './storage'

// Quando a nutricionista abriu o Diário das pacientes pela última vez. O número de novos no menu
// conta os registros depois disso e some ao abrir a página.

const keyFor = (accountId: string) => `painel-carolyne-diario-visto-${accountId}`
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

export function markDiarySeen(accountId: string) {
  writeItem(keyFor(accountId), new Date().toISOString())
  notify()
}

/** Data (ISO) da última visita, ou null se nunca abriu. */
export function useDiarySeen(accountId: string) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      const stop = onOtherTabChange(keyFor(accountId), listener)
      return () => {
        listeners.delete(listener)
        stop()
      }
    },
    () => readItem(keyFor(accountId)),
  )
}

/** Registros depois da última visita. Sem visita anterior, todos contam como novos. */
export const isNew = (createdAt: string, seenAt: string | null) => !seenAt || createdAt > seenAt
