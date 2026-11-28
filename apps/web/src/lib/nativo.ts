// Dentro do app Android (Capacitor), o site roda em https://localhost.
// O Capacitor coloca o objeto window.Capacitor na página; no navegador ele não existe.

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}

export const noApp = typeof window !== 'undefined' && Boolean((window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor?.isNativePlatform?.())

/** Endereço público do site, para links que saem do app (e-mails, convites). */
export const SITE_PUBLICO = 'https://nutricarolyne.github.io/sitenutric/'

/**
 * No app, a tela se comporta como app e não como página: sem zoom de pinça, sem puxar a página
 * além do fim (o "elástico" que arrastava cabeçalho e menu) e sem rolagem para os lados.
 */
export function prepararTelaDoApp() {
  if (!noApp) return
  document.documentElement.classList.add('no-app')
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover')
}
