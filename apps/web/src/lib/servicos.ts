// Serviços externos com chave secreta (Google Gemini e Google Places), sempre pelo servidor.
// Com o Supabase: funções do servidor (Edge Functions) "analisar-prato" e "avaliacoes".
// No modo de teste no computador: as rotas /api do Vite (apps/web/server).
import { normalizeReviews, type GoogleReviewsData } from '@nutri/nucleo/googleReviews'
import { parseMealAnalysis } from '@nutri/nucleo/mealAnalysis'
import type { MealAnalysis } from '@nutri/nucleo/types'
import { conectado, nuvem } from '../data/nuvem'

const URL_FUNCOES = `${import.meta.env.VITE_SUPABASE_URL as string}/functions/v1`

/** Código de erro que a função devolveu (ex.: "sem-chave", "limite"). */
async function codigoDoErro(error: unknown) {
  const resposta = (error as { context?: Response }).context
  try {
    return ((await resposta?.json()) as { error?: string })?.error ?? 'falha-ia'
  } catch {
    return 'falha-ia'
  }
}

/** A análise de prato está disponível (há chave e não foi desligada)? */
export async function iaDisponivel(): Promise<boolean> {
  if (conectado) {
    const { data, error } = await nuvem!.functions.invoke('analisar-prato?status=1', { method: 'GET' })
    return !error && Boolean((data as { disponivel?: boolean })?.disponivel)
  }
  const response = await fetch('/api/ia/status', { cache: 'no-store' })
  if (!response.ok) return false
  return Boolean(((await response.json()) as { disponivel?: boolean }).disponivel)
}

/** Manda a foto para a IA. Devolve a análise conferida pelo núcleo, ou o código do erro. */
export async function analisarPrato(image: string, meal: string): Promise<MealAnalysis | { erro: string }> {
  if (conectado) {
    const { data, error } = await nuvem!.functions.invoke('analisar-prato', { body: { image, meal } })
    if (error) return { erro: await codigoDoErro(error) }
    const { resultado, modelo } = data as { resultado?: unknown; modelo?: string }
    return parseMealAnalysis(resultado, modelo ?? 'gemini') ?? { erro: 'resposta-invalida' }
  }
  const response = await fetch('/api/analisar-prato', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image, meal }) })
  const body = await response.json().catch(() => ({}))
  return response.ok && body.analysis ? (body.analysis as MealAnalysis) : { erro: body.error ?? 'falha-ia' }
}

/** Avaliações do Google: { status } é o código HTTP, para a tela de verificações. */
export async function buscarAvaliacoes(signal?: AbortSignal): Promise<{ status: number; data?: GoogleReviewsData }> {
  const response = await fetch(conectado ? `${URL_FUNCOES}/avaliacoes` : '/api/avaliacoes', { signal })
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return { status: response.ok ? 404 : response.status }
  const raw = await response.json()
  return { status: 200, data: conectado ? normalizeReviews(raw) : (raw as GoogleReviewsData) }
}
