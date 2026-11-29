import { iaDisponivel } from '../../lib/servicos'
import { useEffect, useState } from 'react'
import { asset } from '../../lib/asset'

// Ferramentas do diário alimentar: reduzir a foto antes de enviar ou guardar, e saber se a IA está ligada.

/** Reduz a foto para caber no envio e no navegador. Devolve um data URL JPEG. */
export async function resizeImage(source: Blob, maxSide: number, quality: number) {
  const bitmap = await createImageBitmap(source)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', quality)
}

/** Duas versões da mesma foto: uma maior para a IA e uma miniatura para o diário. */
export async function preparePhoto(source: Blob) {
  if (!source.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.')
  const [forAnalysis, thumbnail] = await Promise.all([resizeImage(source, 1024, 0.82), resizeImage(source, 320, 0.7)])
  return { forAnalysis, thumbnail }
}

export type AiStatus = 'carregando' | 'disponivel' | 'indisponivel'

/** Pergunta ao servidor se existe chave do Gemini configurada. */
export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus>('carregando')
  useEffect(() => {
    let active = true
    iaDisponivel()
      .then((disponivel) => active && setStatus(disponivel ? 'disponivel' : 'indisponivel'))
      .catch(() => active && setStatus('indisponivel'))
    return () => {
      active = false
    }
  }, [])
  return status
}

/** Sugere a refeição pelo horário, para a paciente só confirmar. */
export function mealForTime(date = new Date()) {
  const hour = date.getHours()
  if (hour < 10) return 'Café da manhã'
  if (hour < 12) return 'Lanche da manhã'
  if (hour < 15) return 'Almoço'
  if (hour < 18) return 'Lanche da tarde'
  if (hour < 21) return 'Jantar'
  return 'Ceia'
}

export const aiErrorMessages: Record<string, string> = {
  'sem-chave': 'A análise com IA ainda não foi ativada.',
  limite: 'Muitas análises em pouco tempo. Tente de novo em alguns minutos.',
  'imagem-invalida': 'Não deu para ler essa foto. Tente outra.',
  'chave-recusada': 'A chave do Gemini foi recusada. Avise a administração do site.',
  modelo: 'O modelo do Gemini configurado não aceitou o pedido. Avise a administração do site.',
  cota: 'A conta do Gemini está sem saldo ou no limite de uso. Avise a administração do site.',
  tempo: 'A análise demorou demais. Tente de novo.',
  'resposta-invalida': 'A IA respondeu fora do formato esperado. Tente de novo.',
  desligada: 'A análise com IA está desligada pela administração.',
  login: 'Entre de novo na sua conta para usar a análise.',
  bloqueado: 'Sua conta está bloqueada.',
  'falha-ia': 'Não deu para analisar agora. Tente de novo.',
}

/** Chave do Cache Storage onde o service worker deixa a foto compartilhada de outro app. */
export const SHARED_PHOTO = { cache: 'compartilhado', path: asset('/compartilhado/foto') }
