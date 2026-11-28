// Endereço de um arquivo da pasta public. No GitHub Pages o site fica em /sitenutric/, e não na raiz;
// a base vem do vite.config.ts (BASE_PATH), então o mesmo código serve para os dois lugares.

export const BASE = import.meta.env.BASE_URL

/** asset('/marca/logo.png') → '/marca/logo.png' no computador, '/sitenutric/marca/logo.png' no Pages. */
export const asset = (path: string) => BASE + path.replace(/^\//, '')
