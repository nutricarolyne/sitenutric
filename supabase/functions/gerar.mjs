// Gera as funções do servidor (Supabase Edge Functions) a partir do núcleo, para o pedido à IA
// ser o mesmo do site. Rode: node --experimental-strip-types supabase/functions/gerar.mjs
// Para publicar: Supabase → Edge Functions → a função → Code → colar o index.ts → Deploy.
import { writeFileSync } from 'node:fs'
import { MEAL_ANALYSIS_PROMPT, MEAL_ANALYSIS_SCHEMA } from '../../pacotes/nucleo/src/mealAnalysis.ts'

const pasta = new URL('.', import.meta.url)

writeFileSync(new URL('analisar-prato/index.ts', pasta), `// Análise de foto de prato por IA (gerado por supabase/functions/gerar.mjs; edite lá).
// Só quem está logado e ativo usa. A chave do Google Gemini fica nos segredos do Supabase (GEMINI_API_KEY;
// GEMINI_MODEL troca o modelo), nunca no site, no app ou no repositório. Limite: 15 análises a cada 10 minutos por conta.
// GET  ?status=1 → { disponivel }      POST { image, meal } → { resultado, modelo } (o site confere com o núcleo)
import { createClient } from 'npm:@supabase/supabase-js@2'

const PROMPT = ${JSON.stringify(MEAL_ANALYSIS_PROMPT)}
const SCHEMA = ${JSON.stringify(MEAL_ANALYSIS_SCHEMA)}
// Estável e econômico na lista oficial do Gemini (consultada em 28/11/2026).
const MODELO_PADRAO = 'gemini-3.5-flash-lite'
const IMAGEM = /^data:(image\\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/
const MAX_IMAGEM = 4 * 1024 * 1024
const LIMITE = 15
const JANELA_MIN = 10

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const responder = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const url = Deno.env.get('SUPABASE_URL')!
  const chave = Deno.env.get('GEMINI_API_KEY')
  const modelo = Deno.env.get('GEMINI_MODEL') ?? MODELO_PADRAO
  // Chave secreta do projeto: a nova (SUPABASE_SECRET_KEYS) ou a antiga (service_role), a que existir.
  let segredo = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  try {
    segredo = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? segredo
  } catch { /* fica a antiga */ }
  const servidor = createClient(url, segredo, { auth: { persistSession: false } })
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\\s+/i, '')
  const { data: usuario } = token ? await servidor.auth.getUser(token) : { data: { user: null } }
  if (!usuario.user) return responder(401, { error: 'login' })

  const [{ data: perfil }, { data: config }] = await Promise.all([
    servidor.from('perfis').select('situacao').eq('id', usuario.user.id).maybeSingle(),
    servidor.from('configuracoes').select('valor').eq('chave', 'analise_ia').maybeSingle(),
  ])
  const ligada = config?.valor !== false
  if (new URL(req.url).searchParams.has('status')) return responder(200, { disponivel: Boolean(chave) && ligada })
  if (req.method !== 'POST') return responder(405, { error: 'metodo' })
  if (perfil?.situacao !== 'ativo') return responder(403, { error: 'bloqueado' })
  if (!ligada) return responder(503, { error: 'desligada' })
  if (!chave) return responder(503, { error: 'sem-chave' })

  const desde = new Date(Date.now() - JANELA_MIN * 60_000).toISOString()
  const { count } = await servidor.from('uso_ia').select('*', { count: 'exact', head: true }).eq('conta', usuario.user.id).gte('em', desde)
  if ((count ?? 0) >= LIMITE) return responder(429, { error: 'limite' })

  let imagem = ''
  let refeicao = ''
  try {
    const corpo = await req.json()
    if (typeof corpo.image !== 'string' || corpo.image.length > MAX_IMAGEM || !IMAGEM.test(corpo.image)) return responder(400, { error: 'imagem-invalida' })
    imagem = corpo.image
    if (typeof corpo.meal === 'string') refeicao = corpo.meal.slice(0, 40)
  } catch {
    return responder(400, { error: 'imagem-invalida' })
  }
  await servidor.from('uso_ia').insert({ conta: usuario.user.id })

  const controle = new AbortController()
  const tempo = setTimeout(() => controle.abort(), 45_000)
  try {
    const [, tipo, base64] = imagem.match(IMAGEM)!
    const resposta = await fetch(\`https://generativelanguage.googleapis.com/v1beta/models/\${encodeURIComponent(modelo)}:generateContent\`, {
      method: 'POST',
      signal: controle.signal,
      headers: { 'x-goog-api-key': chave, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [
          { text: refeicao ? \`\${PROMPT}\\nRefeição informada pela paciente: \${refeicao}.\` : PROMPT },
          { inline_data: { mime_type: tipo, data: base64 } },
        ] }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: SCHEMA },
      }),
    })
    if (!resposta.ok) {
      // No log, só o código e a mensagem do Gemini. A chave e a foto nunca.
      const detalhe = await resposta.text().catch(() => '')
      console.error('Gemini respondeu', resposta.status, detalhe.slice(0, 300))
      const chaveRuim = resposta.status === 401 || resposta.status === 403 || (resposta.status === 400 && /API_KEY_INVALID|API key/i.test(detalhe))
      const erro = chaveRuim ? 'chave-recusada' : resposta.status === 404 ? 'modelo' : resposta.status === 429 ? 'cota' : 'falha-ia'
      return responder(502, { error: erro })
    }
    const dados = await resposta.json()
    const texto = dados.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('')
    if (!texto) return responder(502, { error: 'resposta-invalida' })
    return responder(200, { resultado: JSON.parse(texto), modelo })
  } catch (erro) {
    const abortou = (erro as Error).name === 'AbortError'
    return responder(abortou ? 504 : 502, { error: abortou ? 'tempo' : 'falha-ia' })
  } finally {
    clearTimeout(tempo)
  }
})
`)

writeFileSync(new URL('avaliacoes/index.ts', pasta), `// Avaliações do Google da Carolyne para a página principal (gerado por supabase/functions/gerar.mjs).
// Pública (sem login). A chave do Google Places fica nos segredos do Supabase (GOOGLE_PLACES_API_KEY).
// Devolve o que o Google mandou; o site confere e organiza com o núcleo. Sem cache: o Google restringe guardar avaliações.
const PLACE_ID = 'ChIJ_TwukT2X_yARxwa9neai4bQ'
const CAMPOS = 'rating,userRatingCount,googleMapsUri,reviews'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const responder = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const chave = Deno.env.get('GOOGLE_PLACES_API_KEY')
  if (!chave) return responder(503, { error: 'chave-nao-configurada' })
  try {
    const resposta = await fetch(\`https://places.googleapis.com/v1/places/\${PLACE_ID}?languageCode=pt-BR\`, {
      headers: { 'X-Goog-Api-Key': chave, 'X-Goog-FieldMask': CAMPOS },
    })
    if (!resposta.ok) return responder(502, { error: 'falha-no-google' })
    return responder(200, await resposta.json())
  } catch {
    return responder(502, { error: 'falha-no-google' })
  }
})
`)
console.log('funções geradas')
