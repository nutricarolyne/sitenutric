import { buscarAvaliacoes, iaDisponivel } from '../../lib/servicos'
import { conectado, nuvem, PROVEDORES_LIGADOS, type Provedor } from '../../data/nuvem'
import { isValidCpf } from '@nutri/nucleo/cpf'
import { formatShortDate } from '@nutri/nucleo/dates'
import { matchFoods } from '@nutri/nucleo/foodSearch'
import { waterGoalLiters } from '@nutri/nucleo/rules'
import { formatNumber, pluralize } from '@nutri/nucleo/text'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { useCallback, useEffect, useRef, useState } from 'react'
import { contact } from '../../config/site'
import { useAppData } from '../../data/store'

export type CheckStatus = 'ok' | 'atencao' | 'erro' | 'desligado'
export type CheckGroup = 'servicos' | 'funcoes' | 'dados'

export interface Check {
  id: string
  group: CheckGroup
  label: string
  status: CheckStatus
  detail: string
}

type Data = ReturnType<typeof useAppData>

const STORAGE_KEY = 'painel-carolyne-v1'
const TIMEOUT_MS = 8000

async function checkGoogleReviews(): Promise<Pick<Check, 'status' | 'detail'>> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await buscarAvaliacoes(controller.signal)
    if (response.data) {
      const data = response.data
      const rating = data.rating !== undefined ? `nota ${formatNumber(data.rating)}, ` : ''
      return { status: 'ok', detail: `Respondendo: ${rating}${pluralize(data.reviews.length, 'avaliação recebida', 'avaliações recebidas')}.` }
    }
    if (response.status === 503) return { status: 'atencao', detail: conectado ? 'Falta a chave do Google nos segredos do Supabase (GOOGLE_PLACES_API_KEY). Enquanto isso, a página principal mostra os depoimentos fixos.' : 'Falta a chave do Google: salve em Chaves de API, nesta tela. Enquanto isso, a página principal mostra os depoimentos fixos.' }
    if (response.status === 502) return { status: 'erro', detail: 'O Google recusou a consulta. Confira a chave e a cota no Google Cloud.' }
    return { status: 'erro', detail: conectado ? 'A função "avaliacoes" ainda não foi publicada no Supabase.' : 'A rota /api/avaliacoes não existe aqui. Ela só funciona com o servidor do site ligado.' }
  } catch {
    return { status: 'erro', detail: `Sem resposta em ${TIMEOUT_MS / 1000} segundos.` }
  } finally {
    clearTimeout(timer)
  }
}

function checkStorage(): Pick<Check, 'status' | 'detail'> {
  try {
    const probe = 'painel-carolyne-teste'
    localStorage.setItem(probe, '1')
    const works = localStorage.getItem(probe) === '1'
    localStorage.removeItem(probe)
    if (!works) return { status: 'erro', detail: 'O navegador não devolveu o que foi gravado.' }
    const kb = (localStorage.getItem(STORAGE_KEY)?.length ?? 0) / 1024
    return { status: 'ok', detail: `Gravando normalmente. Os dados ocupam ${formatNumber(kb)} KB neste navegador.` }
  } catch {
    return { status: 'erro', detail: 'O navegador bloqueou o armazenamento. Nada é salvo ao recarregar.' }
  }
}

/** Roda a função com uma entrada conhecida e compara com a resposta esperada. */
function selfTest(run: () => boolean, okDetail: string): Pick<Check, 'status' | 'detail'> {
  try {
    return run() ? { status: 'ok', detail: okDetail } : { status: 'erro', detail: 'A resposta não bate com a esperada.' }
  } catch {
    return { status: 'erro', detail: 'A função falhou ao rodar.' }
  }
}

function checkIntegrity({ patients, accounts, plans, appointments }: Data): Pick<Check, 'status' | 'detail'> {
  const missing = (items: { patientId?: string }[]) => items.filter((item) => item.patientId && !patients.some((patient) => patient.id === item.patientId)).length
  const counts: [number, string, string][] = [
    [missing(accounts), 'acesso sem ficha', 'acessos sem ficha'],
    [missing(plans), 'dieta sem paciente', 'dietas sem paciente'],
    [missing(appointments), 'consulta sem paciente', 'consultas sem paciente'],
  ]
  const orphans = counts.filter(([count]) => count > 0).map(([count, singular, plural]) => pluralize(count, singular, plural))
  if (orphans.length) return { status: 'atencao', detail: `Encontrado: ${orphans.join(', ')}.` }
  return { status: 'ok', detail: `${pluralize(patients.length, 'paciente', 'pacientes')}, ${pluralize(plans.length, 'dieta', 'dietas')} e ${pluralize(appointments.length, 'consulta', 'consultas')} ligadas corretamente.` }
}

function checkAdmins({ accounts }: Data): Pick<Check, 'status' | 'detail'> {
  const admins = accounts.filter((account) => account.role === 'admin' && (account.status ?? 'ativo') === 'ativo').length
  return admins ? { status: 'ok', detail: `${pluralize(admins, 'conta de admin ativa', 'contas de admin ativas')}.` } : { status: 'erro', detail: 'Nenhuma conta de admin ativa.' }
}

/** Só confere se há chave: chamar o Gemini aqui gastaria uma análise a cada verificação. */
async function checkAi(enabled: boolean): Promise<Pick<Check, 'status' | 'detail'>> {
  if (!enabled) return { status: 'desligado', detail: 'Desligada em Configurações.' }
  try {
    return (await iaDisponivel())
      ? { status: 'ok', detail: 'Chave do Gemini configurada. As pacientes já podem calcular nutrientes pela foto.' }
      : { status: 'atencao', detail: conectado ? 'Falta a chave do Gemini nos segredos do Supabase (GEMINI_API_KEY), ou a função "analisar-prato" ainda não foi publicada.' : 'Falta a chave do Gemini: salve em Chaves de API, nesta tela.' }
  } catch {
    return { status: 'erro', detail: 'A rota /api/ia/status não respondeu. Ela só funciona com o servidor do site ligado.' }
  }
}

/** Com o Supabase, confere se o servidor de login responde e reconhece a sessão de quem está vendo a tela. */
async function checkServer(): Promise<Pick<Check, 'status' | 'detail'>> {
  if (!conectado) return { status: 'desligado', detail: 'Modo de teste: contas e fichas ficam neste navegador.' }
  try {
    const { data, error } = await nuvem!.auth.getUser()
    if (error || !data.user) return { status: 'atencao', detail: 'O Supabase respondeu, mas não reconheceu a sessão. Saia e entre de novo.' }
    return { status: 'ok', detail: 'Supabase (São Paulo) respondendo. Contas, fichas e arquivos ficam no banco, com as regras de acesso.' }
  } catch {
    return { status: 'erro', detail: 'O Supabase não respondeu. Confira a internet ou o status do projeto no Supabase.' }
  }
}

async function runChecks(data: Data): Promise<Check[]> {
  const off = (detail: string) => ({ status: 'desligado' as const, detail })
  const social = (provedor: Provedor, ligado: string, falta: string) =>
    !conectado ? off('Só funciona com o site ligado ao Supabase. Hoje o botão só mostra um aviso.') : PROVEDORES_LIGADOS[provedor] ? { status: 'ok' as const, detail: ligado } : off(falta)
  const [google, ai, server] = await Promise.all([checkGoogleReviews(), checkAi(data.settings.mealAnalysis), checkServer()])
  return [
    { id: 'google', group: 'servicos', label: 'Avaliações do Google', ...google },
    { id: 'ia', group: 'servicos', label: 'Análise de prato com IA (Gemini)', ...ai },
    { id: 'internet', group: 'servicos', label: 'Conexão com a internet', ...(navigator.onLine ? { status: 'ok', detail: 'Conectado.' } : { status: 'erro', detail: 'Sem conexão. Avaliações e WhatsApp não abrem.' }) },
    { id: 'whatsapp', group: 'servicos', label: 'WhatsApp de contato', ...(whatsappLink(contact.phone, '') ? { status: 'ok', detail: `Botões abrem conversa com ${contact.phone}.` } : { status: 'atencao', detail: 'Telefone de contato ausente ou incompleto em src/config/site.ts.' }) },
    { id: 'servidor', group: 'servicos', label: 'Servidor e banco de dados', ...server },
    { id: 'login-google', group: 'servicos', label: 'Entrar com Google', ...social('google', 'Ligado: cria a conta (com ficha de pré-cadastro e aceite dos termos no primeiro acesso) ou entra na conta que já tem o mesmo e-mail. Cliente OAuth no Google Cloud, projeto "Avaliacoes do Google".', 'Falta ligar o Google em Supabase → Authentication → Sign In / Providers (cliente OAuth grátis do Google Cloud).') },
    { id: 'login-apple', group: 'servicos', label: 'Entrar com Apple', ...social('apple', 'Ligado: cria a conta ou entra na conta que já tem o mesmo e-mail.', 'Falta a conta Apple Developer (paga, anual) e ligar a Apple em Supabase → Authentication → Sign In / Providers. O botão já está pronto e hoje só mostra um aviso.') },
    {
      id: 'email',
      group: 'servicos',
      label: 'Envio de e-mails',
      ...(conectado
        ? { status: 'ok', detail: 'Recuperar senha, convite e confirmação de cadastro saem pelo Supabase, com o remetente e os modelos de Authentication → Emails.' }
        : off('Modo de teste: recuperar senha e avisos por e-mail só funcionam com o site ligado ao Supabase.')),
    },
    { id: 'taco', group: 'servicos', label: 'Cálculo de calorias (TACO)', ...off('Aguardando autorização para usar a tabela TACO.') },
    { id: 'cpf', group: 'funcoes', label: 'Validação de CPF', ...selfTest(() => isValidCpf('529.982.247-25') && !isValidCpf('529.982.247-24'), 'Aceita CPF válido e recusa dígito errado.') },
    { id: 'busca', group: 'funcoes', label: 'Busca de alimentos', ...selfTest(() => matchFoods([{ label: '1 maçã média' }], 'maca').length === 1, 'Encontra “maçã” digitando “maca”.') },
    { id: 'agua', group: 'funcoes', label: 'Meta de água', ...selfTest(() => waterGoalLiters(60) === 2.1, '60 kg dá 2,1 litros por dia (35 ml/kg).') },
    { id: 'datas', group: 'funcoes', label: 'Formato de datas', ...selfTest(() => formatShortDate('2026-01-05T12:00:00') === '05/01/2026', 'Datas no formato dia/mês/ano.') },
    { id: 'armazenamento', group: 'dados', label: 'Armazenamento do navegador', ...checkStorage() },
    { id: 'integridade', group: 'dados', label: 'Ligação entre os dados', ...checkIntegrity(data) },
    { id: 'admins', group: 'dados', label: 'Contas de admin', ...checkAdmins(data) },
  ] as Check[]
}

/** Verifica serviços, funções e dados. Roda ao abrir e quando pedirem de novo. */
export function useSystemChecks() {
  const data = useAppData()
  // Guarda os dados mais recentes sem refazer a verificação a cada mudança.
  const latest = useRef(data)
  useEffect(() => {
    latest.current = data
  })
  const [checks, setChecks] = useState<Check[] | null>(null)
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const [running, setRunning] = useState(false)

  const run = useCallback(async () => {
    setRunning(true)
    setChecks(await runChecks(latest.current))
    setCheckedAt(new Date())
    setRunning(false)
  }, [])

  useEffect(() => {
    void run()
  }, [run])

  return { checks, checkedAt, running, run }
}
