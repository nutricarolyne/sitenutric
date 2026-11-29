import { MEAL_ANALYSIS_PROMPT, MEAL_ANALYSIS_SCHEMA, parseMealAnalysis } from '@nutri/nucleo/mealAnalysis'
import type { Connect, Plugin } from 'vite'
import { getApiKey } from './apiKeysPlugin'

// Rotas da análise de prato por IA:
// GET  /api/ia/status        → se a análise está disponível (há chave do Gemini)
// POST /api/analisar-prato   → recebe a foto e devolve a estimativa de nutrientes
// Modo de teste no computador. Com o Supabase, quem faz isso é a função "analisar-prato" (supabase/functions).

/** Estável e econômico na lista oficial do Gemini (consultada em 28/11/2026). */
const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const MAX_BODY = 4 * 1024 * 1024
const TIMEOUT_MS = 45_000
/** Por endereço de rede: evita que alguém na mesma rede gaste a conta do Gemini. */
const LIMIT = { requests: 15, windowMs: 10 * 60_000 }
const IMAGE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/

const recent = new Map<string, number[]>()

function allow(address: string) {
  const now = Date.now()
  const times = (recent.get(address) ?? []).filter((time) => now - time < LIMIT.windowMs)
  if (times.length >= LIMIT.requests) return false
  recent.set(address, [...times, now])
  return true
}

function readBody(request: Connect.IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > MAX_BODY) reject(new Error('grande-demais'))
    })
    request.on('end', () => resolve(body))
    request.on('error', reject)
  })
}

/** Texto da resposta do Gemini (generateContent): fica em candidates[0].content.parts[].text. */
function outputText(response: unknown) {
  const data = response as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') || undefined
}

export function mealAnalysisPlugin(): Plugin {
  const handler: Connect.NextHandleFunction = async (request, response, next) => {
    const route = request.url?.split('?')[0]
    if (route !== '/api/ia/status' && route !== '/api/analisar-prato') return next()

    const send = (code: number, body: unknown) => {
      response.statusCode = code
      response.setHeader('Content-Type', 'application/json')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify(body))
    }

    const apiKey = getApiKey('GEMINI_API_KEY')
    const model = getApiKey('GEMINI_MODEL') ?? DEFAULT_MODEL
    if (route === '/api/ia/status') return send(200, { disponivel: Boolean(apiKey) })
    if (request.method !== 'POST') return send(405, { error: 'metodo' })
    if (!request.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'formato' })
    if (!apiKey) return send(503, { error: 'sem-chave' })
    if (!allow(request.socket.remoteAddress ?? '')) return send(429, { error: 'limite' })

    let image: string
    let meal = ''
    try {
      const body = JSON.parse(await readBody(request)) as { image?: unknown; meal?: unknown }
      if (typeof body.image !== 'string' || !IMAGE.test(body.image)) return send(400, { error: 'imagem-invalida' })
      image = body.image
      if (typeof body.meal === 'string') meal = body.meal.slice(0, 40)
    } catch (error) {
      return send((error as Error).message === 'grande-demais' ? 413 : 400, { error: 'imagem-invalida' })
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const [, mimeType, data] = image.match(IMAGE)!
      const base = process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta'
      const result = await fetch(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { text: meal ? `${MEAL_ANALYSIS_PROMPT}\nRefeição informada pela paciente: ${meal}.` : MEAL_ANALYSIS_PROMPT },
                { inline_data: { mime_type: mimeType, data } },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json', responseJsonSchema: MEAL_ANALYSIS_SCHEMA },
        }),
      })
      if (!result.ok) {
        // Só o código e a mensagem do Gemini vão para o log; a chave e a foto, nunca.
        const detail = await result.text().catch(() => '')
        console.error(`[ia] Gemini respondeu ${result.status}: ${detail.slice(0, 300)}`)
        const badKey = result.status === 401 || result.status === 403 || (result.status === 400 && /API_KEY_INVALID|API key/i.test(detail))
        const code = badKey ? 'chave-recusada' : result.status === 404 ? 'modelo' : result.status === 429 ? 'cota' : 'falha-ia'
        return send(502, { error: code })
      }
      const text = outputText(await result.json())
      const analysis = text ? parseMealAnalysis(JSON.parse(text), model) : null
      if (!analysis) return send(502, { error: 'resposta-invalida' })
      send(200, { analysis })
    } catch (error) {
      const aborted = (error as Error).name === 'AbortError'
      console.error(`[ia] ${aborted ? 'Tempo esgotado' : 'Falha'} ao consultar o Gemini:`, aborted ? '' : (error as Error).message)
      send(aborted ? 504 : 502, { error: aborted ? 'tempo' : 'falha-ia' })
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    name: 'analise-de-prato',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}
