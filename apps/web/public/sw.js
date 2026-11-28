// Service worker do app instalável (PWA). Só é registrado na versão publicada, não no modo de desenvolvimento.
// Estratégia: sempre tenta a internet primeiro e guarda uma cópia; sem conexão, abre a última cópia.
// As rotas /api nunca são guardadas, para não mostrar dados velhos do servidor.

const CACHE = 'nutri-v3'
// Pasta onde o site está: '/' no computador, '/sitenutric/' no GitHub Pages.
const BASE = new URL(self.registration.scope).pathname

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== 'compartilhado').map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

// Foto compartilhada de outro app (galeria) para o app instalado: guarda e abre o diário da paciente.
async function receiveSharedPhoto(request) {
  const form = await request.formData()
  const file = form.get('foto')
  if (file instanceof File && file.type.startsWith('image/')) {
    const cache = await caches.open('compartilhado')
    await cache.put(BASE + 'compartilhado/foto', new Response(file, { headers: { 'Content-Type': file.type } }))
  }
  return Response.redirect(BASE + 'minha-area?aba=diario&compartilhado=1', 303)
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method === 'POST' && url.pathname === BASE + 'compartilhar') return event.respondWith(receiveSharedPhoto(event.request))
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(event.request, copy))
        }
        return response
      })
      .catch(async () => {
        const cached = await caches.match(event.request)
        // Página que nunca foi aberta: devolve o app, que monta a rota sozinho.
        return cached ?? (event.request.mode === 'navigate' ? caches.match(BASE) : Response.error())
      }),
  )
})
