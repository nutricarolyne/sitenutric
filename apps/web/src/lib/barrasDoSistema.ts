import { noApp } from './nativo'

// No app Android, as barras do celular (relógio em cima, gestos embaixo) ficam fora da página.
// O fundo delas é pintado pelo próprio app (MainActivity, ponte AndroidBarras) com as cores do tema,
// para não aparecer uma faixa branca no tema escuro nem ícones claros sobre fundo claro.

interface PonteDasBarras {
  pintar: (topo: string, base: string, escuro: boolean) => void
}

/** Converte qualquer cor do CSS (hex, rgb, oklch...) em #rrggbb, que o Android entende. */
function emHex(cor: string) {
  const contexto = document.createElement('canvas').getContext('2d')
  if (!contexto) return null
  contexto.fillStyle = '#000000'
  contexto.fillStyle = cor
  const resultado = String(contexto.fillStyle)
  return /^#[0-9a-f]{6}$/i.test(resultado) ? resultado : null
}

function pintar(ponte: PonteDasBarras) {
  const estilo = getComputedStyle(document.documentElement)
  const topo = emHex(estilo.getPropertyValue('--color-canvas').trim())
  const base = emHex(estilo.getPropertyValue('--color-surface').trim())
  if (topo && base) ponte.pintar(topo, base, document.documentElement.dataset.theme === 'dark')
}

/** Pinta as barras agora e de novo sempre que o tema ou a paleta mudar. */
export function acompanharBarrasDoSistema() {
  const ponte = (window as unknown as { AndroidBarras?: PonteDasBarras }).AndroidBarras
  if (!noApp || !ponte) return
  pintar(ponte)
  new MutationObserver(() => pintar(ponte)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
}
