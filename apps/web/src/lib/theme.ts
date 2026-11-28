import { useSyncExternalStore } from 'react'
import { onOtherTabChange, readItem, removeItem, writeItem } from '../data/storage'

export type Theme = 'light' | 'dark'
export type DefaultTheme = Theme | 'system'

// A mesma chave é lida em index.html, antes de a página aparecer.
const STORAGE_KEY = 'painel-carolyne-tema'
const listeners = new Set<() => void>()

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function show(theme: Theme) {
  document.documentElement.dataset.theme = theme
  listeners.forEach((listener) => listener())
}

function setTheme(theme: Theme) {
  writeItem(STORAGE_KEY, theme)
  show(theme)
}

// Trocar o tema em outra aba troca nesta também.
onOtherTabChange(STORAGE_KEY, (value) => value && show(value === 'dark' ? 'dark' : 'light'))

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, currentTheme)
  return { theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark') }
}

/** Se a pessoa já escolheu no botão de sol e lua, o tema padrão do admin não vale para ela. */
export function hasSavedTheme() {
  return readItem(STORAGE_KEY) !== null
}

/** Mostra o novo tema padrão na hora, sem gravar como escolha da pessoa. */
export function applyDefaultTheme(defaultTheme: DefaultTheme) {
  if (hasSavedTheme()) return
  const dark = defaultTheme === 'dark' || (defaultTheme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  show(dark ? 'dark' : 'light')
}

/** Apaga a escolha da pessoa e volta a seguir o tema padrão. */
export function forgetSavedTheme(defaultTheme: DefaultTheme) {
  removeItem(STORAGE_KEY)
  applyDefaultTheme(defaultTheme)
}
