// Avisos de versão nova.
// - Site instalado (PWA): o service worker novo assume e a tela mostra "Atualizar"; ninguém perde um formulário
//   pela metade, porque a página só recarrega quando a pessoa toca no botão.
// - App Android: consulta as versões de teste publicadas no GitHub (Releases) e oferece baixar o APK.
//   A instalação é sempre pelo Android, que confere a assinatura; nada é instalado sozinho.
import { toast } from 'sonner'
import { asset, BASE } from './asset'
import { noApp } from './nativo'

/** Repositório e canal: ajustáveis aqui quando o app for para a loja ou trocar de lugar. */
export const RELEASES = {
  dono: 'nutricarolyne',
  repositorio: 'sitenutric',
  /** Prefixo das versões do canal de teste (o workflow app-android.yml cria app-teste-<número>). */
  canal: 'app-teste-',
}

/** Número desta versão do app (vem do build no GitHub). 0 = feito no computador, sem número. */
export const VERSAO_APP = Number(import.meta.env.VITE_APP_VERSION_CODE || 0)
export const NOME_VERSAO_APP = (import.meta.env.VITE_APP_VERSION_NAME as string | undefined) || 'local'

/** Texto curto da versão para mostrar na tela (login e Meu espaço). */
export function textoDaVersao() {
  if (noApp) return `Versão do app ${NOME_VERSAO_APP}`
  return `Versão do site ${(import.meta.env.VITE_SITE_VERSION as string | undefined) || 'local'}`
}

const ULTIMA_CONSULTA = 'nutri-app-ultima-consulta'
/** Ao abrir o app, consulta no máximo a cada 6 horas. */
const INTERVALO_MS = 6 * 60 * 60 * 1000

export interface VersaoNova {
  numero: number
  nome: string
  notas: string
  apk: string
  publicadaEm: string
}

/** Procura a versão mais nova do canal. Sem internet ou sem versão: devolve null, e o app segue normal. */
export async function procurarVersaoNova(): Promise<VersaoNova | null> {
  const resposta = await fetch(`https://api.github.com/repos/${RELEASES.dono}/${RELEASES.repositorio}/releases?per_page=15`, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!resposta.ok) throw new Error('Não deu para consultar as versões agora.')
  const lista = (await resposta.json()) as { tag_name: string; name: string; body: string; published_at: string; assets: { name: string; browser_download_url: string }[] }[]
  const versoes = lista
    .filter((r) => r.tag_name.startsWith(RELEASES.canal))
    .map((r) => ({ r, numero: Number(r.tag_name.slice(RELEASES.canal.length)), apk: r.assets.find((a) => a.name.endsWith('.apk')) }))
    .filter((v) => Number.isFinite(v.numero) && v.apk)
    .sort((a, b) => b.numero - a.numero)
  const maisNova = versoes[0]
  if (!maisNova || maisNova.numero <= VERSAO_APP) return null
  return { numero: maisNova.numero, nome: maisNova.r.name, notas: maisNova.r.body, apk: maisNova.apk!.browser_download_url, publicadaEm: maisNova.r.published_at }
}

/** Abre o APK no navegador do celular; o Android baixa e pergunta se quer instalar. */
export function baixarVersao(versao: VersaoNova) {
  window.location.href = versao.apk
}

function avisarVersao(versao: VersaoNova) {
  toast(`Versão nova do app: ${versao.nome}`, {
    description: 'Baixe e toque no arquivo para instalar. Seus dados ficam no servidor e não se perdem.',
    duration: 20000,
    action: { label: 'Baixar', onClick: () => baixarVersao(versao) },
  })
}

/** Ao abrir o app Android: consulta (com intervalo) e avisa se houver versão nova. Falhas ficam em silêncio. */
export function verificarAoAbrir() {
  if (!noApp) return
  try {
    const ultima = Number(localStorage.getItem(ULTIMA_CONSULTA) || 0)
    if (Date.now() - ultima < INTERVALO_MS) return
    localStorage.setItem(ULTIMA_CONSULTA, String(Date.now()))
  } catch {
    // Sem armazenamento: consulta mesmo assim.
  }
  void procurarVersaoNova().then((versao) => versao && avisarVersao(versao), () => undefined)
}

/** Botão "Verificar atualizações" do perfil. */
export async function verificarAgora() {
  const id = toast.loading('Procurando versão nova…')
  try {
    const versao = await procurarVersaoNova()
    toast.dismiss(id)
    if (versao) avisarVersao(versao)
    else toast.success(`Você já tem a versão mais nova (${NOME_VERSAO_APP}).`)
  } catch (error) {
    toast.error((error as Error).message, { id })
  }
}

/** Site instalado: registra o service worker e avisa quando uma versão nova assumir. */
export function registrarServiceWorker() {
  if (noApp || !('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(asset('sw.js'), { scope: BASE }).then((registro) => {
      // Confere de tempos em tempos se o site mudou (a cada 30 minutos com a página aberta).
      setInterval(() => void registro.update().catch(() => undefined), 30 * 60 * 1000)
    })
    let jaTinha = Boolean(navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!jaTinha) {
        jaTinha = true
        return
      }
      toast('O site foi atualizado', {
        description: 'Toque em Atualizar quando terminar o que está fazendo.',
        duration: Infinity,
        action: { label: 'Atualizar', onClick: () => window.location.reload() },
      })
    })
  })
}
