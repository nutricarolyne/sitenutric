import { useSyncExternalStore } from 'react'
import { palettes, type PaletteId } from '../config/palettes'
import { onOtherTabChange, readItem, writeItem } from '../data/storage'
import type { DefaultTheme } from './theme'
import { aoReceberAparencia } from '../data/nuvem'

export type { DefaultTheme }

export interface Appearance {
  palette: PaletteId
  /** Tema de quem ainda não escolheu no botão de sol e lua. */
  defaultTheme: DefaultTheme
}

// A mesma chave é lida em index.html, antes de a página aparecer.
const STORAGE_KEY = 'painel-carolyne-aparencia'
const fallback: Appearance = { palette: 'rose', defaultTheme: 'light' }
const listeners = new Set<() => void>()

/** Confere o que foi lido: paleta ou tema desconhecido volta ao padrão. */
function parse(value: string | null): Appearance {
  try {
    const saved = JSON.parse(value ?? '{}') as Partial<Appearance>
    return {
      palette: palettes.some((palette) => palette.id === saved.palette) ? (saved.palette as PaletteId) : fallback.palette,
      defaultTheme: saved.defaultTheme === 'dark' || saved.defaultTheme === 'system' ? saved.defaultTheme : fallback.defaultTheme,
    }
  } catch {
    return fallback
  }
}

let current = parse(readItem(STORAGE_KEY))

function apply(next: Appearance) {
  current = next
  if (next.palette === 'rose') delete document.documentElement.dataset.palette
  else document.documentElement.dataset.palette = next.palette
  listeners.forEach((listener) => listener())
}

// A paleta escolhida em outra aba aparece nesta sem recarregar.
onOtherTabChange(STORAGE_KEY, (value) => apply(parse(value)))

// Com o servidor, a aparência escolhida no admin vale para todo mundo: chega junto com os dados.
aoReceberAparencia(({ paleta, tema }) => {
  const next = parse(JSON.stringify({ palette: paleta, defaultTheme: tema }))
  if (next.palette !== current.palette || next.defaultTheme !== current.defaultTheme) setAppearance(next)
})

export function setAppearance(update: Partial<Appearance>) {
  apply({ ...current, ...update })
  writeItem(STORAGE_KEY, JSON.stringify(current))
}

export function useAppearance() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => current,
  )
}
