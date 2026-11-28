// Avaliações do Google da Carolyne para a página principal (gerado por supabase/functions/gerar.mjs).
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
    const resposta = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=pt-BR`, {
      headers: { 'X-Goog-Api-Key': chave, 'X-Goog-FieldMask': CAMPOS },
    })
    if (!resposta.ok) return responder(502, { error: 'falha-no-google' })
    return responder(200, await resposta.json())
  } catch {
    return responder(502, { error: 'falha-no-google' })
  }
})
