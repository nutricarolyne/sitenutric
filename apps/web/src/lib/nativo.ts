// Dentro do app Android (Capacitor), o site roda em https://localhost.
// O Capacitor coloca o objeto window.Capacitor na página; no navegador ele não existe.

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}

export const noApp = Boolean((window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor?.isNativePlatform?.())

/** Endereço público do site, para links que saem do app (e-mails, convites). */
export const SITE_PUBLICO = 'https://nutricarolyne.github.io/sitenutric/'
