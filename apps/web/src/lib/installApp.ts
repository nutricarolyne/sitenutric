// Instalação do site como app (PWA): qual celular é, se já está instalado e o pedido de instalação do Android.
import { useEffect, useState } from 'react'
import { noApp } from './nativo'

export type Platform = 'android' | 'iphone'

/** Evento do Chrome/Android que permite abrir a janela "Instalar app" por um botão nosso. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let savedPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

// O evento chega cedo, às vezes antes da página do app abrir; por isso fica guardado aqui desde o início.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    savedPrompt = event as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    savedPrompt = null
    notify()
  })
}

/** iPhone e iPad (o iPad novo se apresenta como Mac com tela de toque). */
export function isIos() {
  const { userAgent, maxTouchPoints } = navigator
  return /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
}

export function isAndroid() {
  return /Android/i.test(navigator.userAgent)
}

/** Celular ou tablet; no computador a página pede para abrir no celular. */
export function isMobile() {
  return isIos() || isAndroid()
}

export function detectPlatform(): Platform {
  return isIos() ? 'iphone' : 'android'
}

/** Aberto pelo ícone do app (PWA ou app Android), e não pelo navegador. */
export function isInstalled() {
  return noApp || window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

/** Devolve a função que abre a janela de instalação do Android, ou null quando o navegador não ofereceu. */
export function useInstallPrompt() {
  const [prompt, setPrompt] = useState(savedPrompt)

  useEffect(() => {
    const update = () => setPrompt(savedPrompt)
    listeners.add(update)
    update()
    return () => void listeners.delete(update)
  }, [])

  if (!prompt) return null
  return async () => {
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    savedPrompt = null
    notify()
    return outcome === 'accepted'
  }
}
