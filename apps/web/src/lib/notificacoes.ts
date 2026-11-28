// Notificações no celular (app Android): lembrete de beber água e aviso das consultas.
// São agendadas no próprio aparelho, sem servidor: funcionam mesmo com o app fechado e sem internet.
// No navegador não há como agendar com o site fechado, então as opções só aparecem no app.
import { LocalNotifications } from '@capacitor/local-notifications'
import { noApp } from './nativo'

export const notificacoesDisponiveis = noApp

const CHAVE_AGUA = 'nutri-lembrete-agua'
// Faixas de números das notificações, para remarcar um tipo sem apagar o outro.
const BASE_AGUA = 10_000
const BASE_CONSULTA = 20_000
const DIAS_AGENDADOS = 7

export interface LembreteAgua {
  ligado: boolean
  /** Intervalo entre os lembretes, em minutos. */
  intervalo: number
  /** Horário do primeiro e do último lembrete do dia ("08:00", "21:00"). */
  inicio: string
  fim: string
}

export const lembretePadrao: LembreteAgua = { ligado: false, intervalo: 120, inicio: '08:00', fim: '21:00' }

export function lerLembreteAgua(): LembreteAgua {
  try {
    return { ...lembretePadrao, ...JSON.parse(localStorage.getItem(CHAVE_AGUA) ?? '{}') }
  } catch {
    return lembretePadrao
  }
}

/** Pede permissão para notificar (Android 13+ mostra a pergunta do sistema). */
export async function pedirPermissao(): Promise<boolean> {
  if (!noApp) return false
  const atual = await LocalNotifications.checkPermissions()
  if (atual.display === 'granted') return true
  const resposta = await LocalNotifications.requestPermissions()
  return resposta.display === 'granted'
}

async function cancelarFaixa(base: number) {
  const { notifications } = await LocalNotifications.getPending()
  const minhas = notifications.filter((n) => n.id >= base && n.id < base + 10_000)
  if (minhas.length) await LocalNotifications.cancel({ notifications: minhas.map((n) => ({ id: n.id })) })
}

const minutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Horários dos lembretes de água nos próximos dias, a partir de agora. Exportado para os testes. */
export function horariosDeAgua(config: LembreteAgua, agora = new Date(), dias = DIAS_AGENDADOS): Date[] {
  const inicio = minutos(config.inicio)
  const fim = minutos(config.fim)
  if (!config.ligado || config.intervalo < 15 || fim <= inicio) return []
  const lista: Date[] = []
  for (let d = 0; d < dias; d++) {
    for (let m = inicio; m <= fim; m += config.intervalo) {
      const quando = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + d, Math.floor(m / 60), m % 60)
      if (quando > agora) lista.push(quando)
    }
  }
  return lista.slice(0, 200)
}

const frasesAgua = [
  'Um copo agora ajuda a chegar na sua meta de hoje.',
  'Pausa rápida: que tal uns goles de água?',
  'Seu corpo agradece. Hora de se hidratar.',
  'Lembrete gentil: beba um pouco de água.',
]

/** Grava a escolha e remarca os lembretes de água no aparelho. */
export async function salvarLembreteAgua(config: LembreteAgua): Promise<boolean> {
  localStorage.setItem(CHAVE_AGUA, JSON.stringify(config))
  if (!noApp) return false
  if (config.ligado && !(await pedirPermissao())) return false
  await cancelarFaixa(BASE_AGUA)
  const horarios = horariosDeAgua(config)
  if (horarios.length) {
    await LocalNotifications.schedule({
      notifications: horarios.map((at, i) => ({
        id: BASE_AGUA + i,
        title: 'Hora de beber água',
        body: frasesAgua[i % frasesAgua.length],
        schedule: { at, allowWhileIdle: true },
        extra: { abrir: 'agua' },
        smallIcon: 'ic_stat_nutricarol',
        iconColor: '#7a2f3b',
      })),
    })
  }
  return true
}

/** Remarca os lembretes ao abrir o app, para a semana agendada nunca acabar. */
export async function renovarLembretes() {
  if (!noApp) return
  const config = lerLembreteAgua()
  if (!config.ligado) return
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'granted') await salvarLembreteAgua(config)
}

/** Aviso um dia antes e uma hora antes de cada consulta marcada. */
export async function agendarAvisosDeConsulta(consultas: { id: string; start: string; mode?: string }[]) {
  if (!noApp) return
  const { display } = await LocalNotifications.checkPermissions()
  if (display !== 'granted') return
  await cancelarFaixa(BASE_CONSULTA)
  const agora = Date.now()
  const avisos = consultas
    .flatMap((c) => {
      const inicio = new Date(c.start).getTime()
      const hora = new Date(c.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      const onde = c.mode === 'online' ? 'online' : 'presencial'
      return [
        { at: inicio - 24 * 3600_000, title: 'Sua consulta é amanhã', body: `Consulta ${onde} às ${hora}. Até lá!` },
        { at: inicio - 3600_000, title: 'Sua consulta é daqui a 1 hora', body: `Consulta ${onde} às ${hora}.` },
      ]
    })
    .filter((a) => a.at > agora)
    .slice(0, 60)
  if (avisos.length) {
    await LocalNotifications.schedule({
      notifications: avisos.map((a, i) => ({
        id: BASE_CONSULTA + i,
        title: a.title,
        body: a.body,
        schedule: { at: new Date(a.at), allowWhileIdle: true },
        extra: { abrir: 'consultas' },
        smallIcon: 'ic_stat_nutricarol',
        iconColor: '#7a2f3b',
      })),
    })
  }
}

/** Ao tocar numa notificação, abre a tela certa do app. */
export function aoTocarNaNotificacao(abrir: (tela: string) => void) {
  if (!noApp) return () => undefined
  const ouvinte = LocalNotifications.addListener('localNotificationActionPerformed', (acao) => {
    const tela = (acao.notification.extra as { abrir?: string } | undefined)?.abrir
    if (tela) abrir(tela)
  })
  return () => void ouvinte.then((o) => o.remove())
}

/** Mostra uma notificação de teste agora (para conferir se está chegando). */
export async function notificacaoDeTeste() {
  if (!(await pedirPermissao())) return false
  await LocalNotifications.schedule({
    notifications: [{ id: 9_999, title: 'Notificações ligadas', body: 'É assim que os lembretes vão aparecer.', schedule: { at: new Date(Date.now() + 2000) }, smallIcon: 'ic_stat_nutricarol', iconColor: '#7a2f3b' }],
  })
  return true
}
