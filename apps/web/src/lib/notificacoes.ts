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

export interface HorarioAgua {
  /** "12:00" */
  hora: string
  /** Quanto beber nesse horário. */
  ml: number
}

export interface LembreteAgua {
  ligado: boolean
  horarios: HorarioAgua[]
}

export const lembretePadrao: LembreteAgua = {
  ligado: false,
  horarios: [
    { hora: '09:00', ml: 300 },
    { hora: '12:00', ml: 300 },
    { hora: '15:00', ml: 300 },
    { hora: '18:00', ml: 300 },
  ],
}

export function lerLembreteAgua(): LembreteAgua {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_AGUA) ?? '{}') as Partial<LembreteAgua>
    return { ligado: Boolean(salvo.ligado), horarios: Array.isArray(salvo.horarios) ? salvo.horarios : lembretePadrao.horarios }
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

/** Horários válidos, sem repetidos e em ordem. Exportado para os testes. */
export function horariosValidos(config: LembreteAgua): HorarioAgua[] {
  const vistos = new Set<string>()
  return config.horarios
    .filter((h) => /^\d{2}:\d{2}$/.test(h.hora) && h.ml >= 50 && h.ml <= 2000)
    .filter((h) => (vistos.has(h.hora) ? false : (vistos.add(h.hora), true)))
    .sort((a, b) => a.hora.localeCompare(b.hora))
}

let tiposRegistrados = false
async function registrarBotoes() {
  if (tiposRegistrados) return
  await LocalNotifications.registerActionTypes({
    types: [{ id: 'agua', actions: [{ id: 'registrar', title: 'Já bebi' }] }],
  })
  tiposRegistrados = true
}

/** Grava a escolha e remarca os lembretes diários de água no aparelho. */
export async function salvarLembreteAgua(config: LembreteAgua): Promise<boolean> {
  localStorage.setItem(CHAVE_AGUA, JSON.stringify(config))
  if (!noApp) return false
  if (config.ligado && !(await pedirPermissao())) return false
  await cancelarFaixa(BASE_AGUA)
  if (!config.ligado) return true
  await registrarBotoes()
  const lista = horariosValidos(config)
  if (lista.length) {
    await LocalNotifications.schedule({
      notifications: lista.map((h, i) => {
        const [hour, minute] = h.hora.split(':').map(Number)
        return {
          id: BASE_AGUA + i,
          title: '💧 Hora de beber água',
          body: `Beba ${h.ml} ml agora 🥤 Toque em "Já bebi" para registrar.`,
          // Repete todo dia nesse horário.
          schedule: { on: { hour, minute }, allowWhileIdle: true },
          actionTypeId: 'agua',
          extra: { abrir: 'agua', ml: h.ml },
          smallIcon: 'ic_stat_nutricarol',
          iconColor: '#7a2f3b',
        }
      }),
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
        { at: inicio - 24 * 3600_000, title: '📅 Sua consulta é amanhã', body: `Consulta ${onde} às ${hora}. Até lá! 🌿` },
        { at: inicio - 3600_000, title: '⏰ Sua consulta é daqui a 1 hora', body: `Consulta ${onde} às ${hora}.` },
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

/** Ao tocar numa notificação, abre a tela certa do app. No "Já bebi" do lembrete, registra a água. */
export function aoTocarNaNotificacao(abrir: (tela: string) => void, registrarAgua: (ml: number) => void) {
  if (!noApp) return () => undefined
  const ouvinte = LocalNotifications.addListener('localNotificationActionPerformed', (acao) => {
    const extra = acao.notification.extra as { abrir?: string; ml?: number } | undefined
    if (acao.actionId === 'registrar' && extra?.ml) return registrarAgua(extra.ml)
    if (extra?.abrir) abrir(extra.abrir)
  })
  return () => void ouvinte.then((o) => o.remove())
}

/** Mostra uma notificação de teste agora (para conferir se está chegando). */
export async function notificacaoDeTeste() {
  if (!(await pedirPermissao())) return false
  await LocalNotifications.schedule({
    notifications: [{ id: 9_999, title: '🔔 Notificações ligadas', body: 'É assim que os lembretes vão aparecer ✨', schedule: { at: new Date(Date.now() + 2000) }, smallIcon: 'ic_stat_nutricarol', iconColor: '#7a2f3b' }],
  })
  return true
}

/** Mensagem nova da nutricionista com o app em segundo plano: aviso no celular. */
export async function avisarMensagem(de: string, texto: string) {
  if (!noApp) return
  const { display } = await LocalNotifications.checkPermissions()
  if (display !== 'granted') return
  await LocalNotifications.schedule({
    notifications: [
      {
        id: 30_000 + Math.floor(Math.random() * 9_000),
        title: `💬 ${de}`,
        body: texto.length > 140 ? `${texto.slice(0, 137)}…` : texto,
        schedule: { at: new Date(Date.now() + 500) },
        extra: { abrir: 'contato' },
        smallIcon: 'ic_stat_nutricarol',
        iconColor: '#7a2f3b',
      },
    ],
  })
}
