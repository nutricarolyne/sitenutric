import fs from 'node:fs'
import path from 'node:path'
import type { Connect, Plugin } from 'vite'

const SECRET = /^[A-Za-z0-9_\-.:]{10,300}$/

/**
 * Chaves que a tela do admin pode configurar. Para incluir outra, acrescente aqui.
 * secret: false é configuração comum (como o nome do modelo): a tela mostra o valor inteiro.
 */
export const API_KEYS = [
  {
    name: 'GOOGLE_PLACES_API_KEY',
    label: 'Google Places (avaliações)',
    help: 'Mostra as avaliações do Google na página principal. Gerada no Google Cloud, com a Places API (New) ativada.',
    secret: true,
    pattern: SECRET,
  },
  {
    name: 'GEMINI_API_KEY',
    label: 'Google Gemini (análise de pratos)',
    help: 'Calcula os nutrientes da foto do prato na área da paciente. Gerada no Google AI Studio, em Get API key. No plano gratuito o Google pode usar os envios para melhorar os produtos dele; com cobrança ativa, não.',
    secret: true,
    pattern: SECRET,
  },
  {
    name: 'GEMINI_MODEL',
    label: 'Modelo do Gemini',
    help: 'Opcional. Sem preencher, usa gemini-3.5-flash-lite, o modelo estável e econômico da lista oficial em novembro de 2026. Troque se o Google desligar esse modelo.',
    secret: false,
    pattern: /^[a-z0-9][a-z0-9.\-]{1,60}$/,
  },
] as const

export type ApiKeyName = (typeof API_KEYS)[number]['name']

/** Valores em uso pelo servidor. Começam com o .env.local e mudam quando o admin salva uma chave. */
const current = new Map<ApiKeyName, string>()

export const getApiKey = (name: ApiKeyName) => current.get(name)

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

const hostOf = (value: string | undefined) => value?.replace(/:\d+$/, '').toLowerCase()

/**
 * Só aceita quem está neste computador: o site também abre pela Radmin e pelo Wi-Fi,
 * e ninguém de lá pode ver ou trocar as chaves. A conferência do Host e da Origem
 * impede que outra página aberta no navegador mande chaves para cá.
 */
function isLocal(request: Connect.IncomingMessage) {
  if (!LOOPBACK.has(request.socket.remoteAddress ?? '')) return false
  if (!LOCAL_HOSTS.has(hostOf(request.headers.host) ?? '')) return false
  const origin = request.headers.origin
  if (!origin) return true
  try {
    return LOCAL_HOSTS.has(hostOf(new URL(origin).host) ?? '')
  } catch {
    return false
  }
}

/** Só o final da chave, para conferir qual está em uso sem mostrar a chave. */
const ending = (value: string) => `…${value.slice(-4)}`

function status() {
  return API_KEYS.map(({ name, label, help, secret }) => {
    const value = current.get(name)
    return { name, label, help, secret, configured: Boolean(value), ending: value ? (secret ? ending(value) : value) : undefined }
  })
}

/** Troca ou apaga uma linha do .env.local, mantendo as outras como estão. */
function writeEnvFile(file: string, name: ApiKeyName, value: string | undefined) {
  const lines = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/\r?\n/) : []
  const kept = lines.filter((line) => !line.startsWith(`${name}=`))
  while (kept.length && kept[kept.length - 1] === '') kept.pop()
  if (value) kept.push(`${name}=${value}`)
  fs.writeFileSync(file, kept.length ? `${kept.join('\n')}\n` : '')
}

function readBody(request: Connect.IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > 4096) reject(new Error('grande demais'))
    })
    request.on('end', () => resolve(body))
    request.on('error', reject)
  })
}

/**
 * Serve /api/chaves: GET mostra quais chaves estão configuradas (só o final de cada uma)
 * e PUT grava ou apaga uma chave no .env.local. Nunca devolve a chave inteira.
 */
export function apiKeysPlugin(envDir: string, initial: Record<string, string>): Plugin {
  for (const { name } of API_KEYS) if (initial[name]) current.set(name, initial[name])
  const envFile = path.join(envDir, '.env.local')

  const handler: Connect.NextHandleFunction = async (request, response, next) => {
    if (request.url?.split('?')[0] !== '/api/chaves') return next()

    const send = (code: number, body: unknown) => {
      response.statusCode = code
      response.setHeader('Content-Type', 'application/json')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify(body))
    }

    if (!isLocal(request)) return send(403, { error: 'so-neste-computador' })
    if (request.method === 'GET') return send(200, status())
    if (request.method !== 'PUT') return send(405, { error: 'metodo' })
    if (!request.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'formato' })

    try {
      const { name, value } = JSON.parse(await readBody(request)) as { name?: string; value?: string }
      const entry = API_KEYS.find((item) => item.name === name)
      if (!entry) return send(400, { error: 'chave-desconhecida' })
      const key = entry.name
      const clean = value?.trim() ?? ''
      if (clean && !entry.pattern.test(clean)) return send(400, { error: 'valor-invalido' })
      writeEnvFile(envFile, key, clean || undefined)
      if (clean) current.set(key, clean)
      else current.delete(key)
      console.info(`[chaves] ${key} ${clean ? 'salva' : 'removida'} em .env.local`)
      send(200, status())
    } catch {
      send(400, { error: 'pedido-invalido' })
    }
  }

  return {
    name: 'chaves-de-api',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}
