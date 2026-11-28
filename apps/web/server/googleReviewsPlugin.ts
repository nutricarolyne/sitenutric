import { normalizeReviews } from '@nutri/nucleo/googleReviews'
import type { Connect, Plugin } from 'vite'

// Ficha "Nutricionista Carolyne Pereira" no Google Maps.
const PLACE_ID = 'ChIJ_TwukT2X_yARxwa9neai4bQ'
const FIELDS = 'rating,userRatingCount,googleMapsUri,reviews'

/**
 * Serve /api/avaliacoes para a página principal, mantendo a chave fora do navegador.
 * Sem cache: o Google restringe guardar avaliações. Quando houver servidor próprio, esta rota vai para lá.
 */
export function googleReviewsPlugin(getApiKey: () => string | undefined): Plugin {
  const handler: Connect.NextHandleFunction = async (request, response, next) => {
    if (request.url?.split('?')[0] !== '/api/avaliacoes') return next()

    const send = (status: number, body: unknown) => {
      response.statusCode = status
      response.setHeader('Content-Type', 'application/json')
      response.end(JSON.stringify(body))
    }

    // Lida a cada pedido: a chave salva pela tela do admin vale na hora, sem reiniciar.
    const apiKey = getApiKey()
    if (!apiKey) return send(503, { error: 'chave-nao-configurada' })

    try {
      const result = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=pt-BR`, {
        headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': FIELDS },
      })
      if (!result.ok) {
        console.error(`[avaliações] Google respondeu ${result.status}: ${await result.text()}`)
        return send(502, { error: 'falha-no-google' })
      }
      send(200, normalizeReviews(await result.json()))
    } catch (error) {
      console.error('[avaliações] Falha ao consultar o Google:', error)
      send(502, { error: 'falha-no-google' })
    }
  }

  return {
    name: 'avaliacoes-google',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}
