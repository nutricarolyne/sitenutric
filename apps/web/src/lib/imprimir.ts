import { noApp } from './nativo'

/** Ponte criada pelo app Android (MainActivity.java): abre a tela de impressão do Android, com "Salvar como PDF". */
interface AndroidImpressao {
  imprimir: (titulo: string) => void
}

/** Imprimir ou salvar em PDF. No navegador, a impressão do próprio navegador; no app Android, a do Android. */
export function imprimir(titulo = document.title) {
  const nativo = (window as unknown as { AndroidImpressao?: AndroidImpressao }).AndroidImpressao
  if (noApp && nativo) return nativo.imprimir(titulo)
  window.print()
}
