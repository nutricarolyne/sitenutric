// Página "Baixe o app": como instalar o app da paciente no Android e no iPhone.
import { procurarVersaoNova, type VersaoNova } from '../lib/atualizacao'
import { ArrowLeft, Camera, CalendarDays, Check, Copy, Download, EllipsisVertical, Salad, Share, SquarePlus, TrendingUp, Wifi, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, NavLink, useParams } from 'react-router'
import { toast } from 'sonner'
import { AppPhone } from '../components/landing/AppPhone'
import { Blob } from '../components/landing/Shapes'
import { Button, buttonClass } from '../components/ui/Button'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { clinic } from '../config/clinic'
import { detectPlatform, isInstalled, isMobile, useInstallPrompt, type Platform } from '../lib/installApp'
import { cn } from '../lib/utils'
import { asset } from '../lib/asset'

const platforms: Record<Platform, { label: string; browser: string }> = {
  android: { label: 'Android', browser: 'Chrome' },
  iphone: { label: 'iPhone', browser: 'Safari' },
}

const features: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Salad, title: 'Sua dieta', text: 'O plano alimentar sempre à mão, sem procurar PDF no WhatsApp.' },
  { icon: Camera, title: 'Diário com foto', text: 'Fotografe o prato e a Carolyne acompanha o que você comeu.' },
  { icon: TrendingUp, title: 'Sua evolução', text: 'Peso e medidas de cada consulta num gráfico.' },
  { icon: CalendarDays, title: 'Próxima consulta', text: 'Dia, horário e se é presencial ou online.' },
]

/** Passos de cada celular. `icon` mostra o botão que a pessoa vai procurar na tela. */
const steps: Record<Platform, { title: ReactNode; text: string; icon?: LucideIcon }[]> = {
  android: [
    { title: 'Abra esta página no Chrome', text: 'Se você chegou por outro aplicativo (Instagram, WhatsApp), toque em "Abrir no Chrome".' },
    { title: 'Toque no menu', text: 'Os três pontinhos no canto de cima, à direita.', icon: EllipsisVertical },
    { title: 'Escolha "Instalar app"', text: 'Em alguns celulares o nome é "Adicionar à tela inicial". Confirme em "Instalar".', icon: Download },
    { title: 'Abra pelo ícone', text: 'O app aparece junto dos outros aplicativos. Entre com o e-mail e a senha que você recebeu.' },
  ],
  iphone: [
    { title: 'Abra esta página no Safari', text: 'A instalação no iPhone só funciona pelo Safari. Se abriu por outro aplicativo, toque em "Abrir no Safari".' },
    { title: 'Toque em Compartilhar', text: 'O quadrado com a seta para cima, na barra de baixo (ou de cima, no iPad).', icon: Share },
    { title: 'Escolha "Adicionar à Tela de Início"', text: 'Role a lista para baixo se não aparecer logo. Depois toque em "Adicionar".', icon: SquarePlus },
    { title: 'Abra pelo ícone', text: 'O app aparece na tela de início. Entre com o e-mail e a senha que você recebeu.' },
  ],
}

function Header() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 md:px-8">
      <Link to="/" className="flex min-w-0 items-center gap-2.5">
        <img src={asset('/marca/logo.png')} alt="" className="h-8 w-auto" />
        <span className="truncate font-display text-lg font-medium text-brand-900">{clinic.fullName}</span>
      </Link>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <Link to="/" aria-label="Voltar ao site" className={cn(buttonClass('ghost', 'sm'), 'rounded-full')}>
          <ArrowLeft className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">Voltar ao site</span>
        </Link>
      </div>
    </header>
  )
}

function PlatformTabs({ current }: { current: Platform }) {
  return (
    <nav aria-label="Escolha o celular" className="inline-flex gap-1 rounded-full bg-surface p-1 shadow-card">
      {(Object.keys(platforms) as Platform[]).map((platform) => (
        <NavLink
          key={platform}
          to={`/app/${platform}`}
          aria-current={platform === current ? 'page' : undefined}
          className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${platform === current ? 'bg-fill text-white' : 'text-muted hover:text-ink'}`}
        >
          {platforms[platform].label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Android com o pedido de instalação disponível: um botão resolve, sem passos. */
function InstallButton() {
  const install = useInstallPrompt()
  if (!install) return null
  return (
    <Button
      className="h-12 rounded-full px-7"
      onClick={async () => {
        if (await install()) toast.success('App instalado. Procure o ícone junto dos outros aplicativos.')
      }}
    >
      <Download className="size-4" aria-hidden />
      Instalar app
    </Button>
  )
}

/** No computador, a pessoa precisa levar o endereço para o celular. */
function OpenOnPhone({ platform }: { platform: Platform }) {
  const address = `${window.location.origin}/app/${platform}`
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Não deu para copiar. Selecione o endereço e copie à mão.')
    }
  }

  return (
    <div className="rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-100 ring-inset">
      <p className="text-sm font-semibold text-brand-900">Você está no computador. Abra este endereço no seu {platforms[platform].label}:</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg bg-surface px-3 py-2 text-sm">{address}</code>
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? 'Copiado' : 'Copiar'}
        </Button>
      </div>
    </div>
  )
}

function Steps({ platform }: { platform: Platform }) {
  return (
    <ol className="grid gap-3">
      {steps[platform].map(({ title, text, icon: Icon }, index) => (
        <li key={index} className="flex gap-4 rounded-2xl bg-surface p-4 shadow-card md:p-5">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 font-display text-lg text-brand-900 lining-nums">{index + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{title}</p>
            <p className="mt-0.5 text-sm text-muted">{text}</p>
          </div>
          {Icon && (
            <span className="inline-flex size-10 shrink-0 items-center justify-center self-center rounded-xl bg-canvas text-ink ring-1 ring-line ring-inset" title="O botão é este">
              <Icon className="size-5" aria-hidden />
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

export function AppInstallPage() {
  const { sistema } = useParams()
  const [installed, setInstalled] = useState(false)
  const [mobile, setMobile] = useState(true)

  useEffect(() => {
    setInstalled(isInstalled())
    setMobile(isMobile())
  }, [])

  // "/app" e endereços desconhecidos vão para o celular que a pessoa está usando.
  if (sistema !== 'android' && sistema !== 'iphone') return <Navigate to={`/app/${detectPlatform()}`} replace />
  const platform: Platform = sistema
  const { label, browser } = platforms[platform]

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <Blob className="pointer-events-none absolute -top-40 -left-40 size-[28rem] text-brand-300/40" />
      <div className="relative">
        <Header />
        <main className="mx-auto grid w-full max-w-5xl gap-10 px-4 pt-6 pb-16 md:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16 lg:pt-12">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <img src={asset('/icones/icone-192.png')} alt="" className="size-14 rounded-2xl shadow-card" />
              <div>
                <p className="font-bold">{clinic.appName}</p>
                <p className="text-sm text-muted">App da paciente de {clinic.fullName} · grátis</p>
              </div>
            </div>
            <h1 className="mt-6 font-display text-4xl font-medium tracking-tight text-brand-900 md:text-5xl">
              Baixe o {clinic.appName} no seu {label}
            </h1>
            <p className="mt-3 max-w-xl text-lg text-muted">Instale direto pelo {browser}, em menos de um minuto. Ocupa pouco espaço e abre como qualquer outro aplicativo.</p>

            <div className="mt-6">
              <PlatformTabs current={platform} />
            </div>

            <div className="mt-6 grid gap-4">
              {installed ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sage-soft p-4 text-sage-ink">
                  <p className="flex items-center gap-2 font-semibold">
                    <Check className="size-5" aria-hidden />O app já está instalado neste celular.
                  </p>
                  <Link to="/login" className={buttonClass('primary', 'sm')}>
                    Entrar
                  </Link>
                </div>
              ) : (
                <>
                  {!mobile && <OpenOnPhone platform={platform} />}
                  {platform === 'android' && <InstallButton />}
                  <Steps platform={platform} />
                  {platform === 'android' && <ApkDownload />}
                </>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs text-muted">
              <Wifi className="mt-px size-3.5 shrink-0" aria-hidden />
              O {clinic.appName} não fica na Google Play nem na App Store: a instalação é feita por esta página. Para entrar, use o acesso que a {clinic.professionalName} te enviou ou crie sua conta.
            </p>
          </div>

          <div className="hidden lg:block">
            <AppPhone className="sticky top-8" />
          </div>
        </main>

        <section aria-labelledby="recursos-titulo" className="bg-surface py-14">
          <div className="mx-auto w-full max-w-5xl px-4 md:px-8">
            <h2 id="recursos-titulo" className="font-display text-3xl font-medium text-brand-900">
              O que tem no app
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl bg-canvas p-5">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <p className="mt-3 font-bold">{title}</p>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

/** Versão de teste do app Android (APK), quando o GitHub já publicou uma. Mostra só o que existe de verdade. */
function ApkDownload() {
  const [versao, setVersao] = useState<VersaoNova | null>()
  useEffect(() => {
    void procurarVersaoNova().then(setVersao, () => setVersao(null))
  }, [])
  if (!versao) return null
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-line ring-inset">
      <p className="font-bold">Ou baixe o app Android (versão de teste)</p>
      <p className="mt-1 text-sm text-muted">
        {versao.nome} · publicada em {new Date(versao.publicadaEm).toLocaleDateString('pt-BR')}. Depois de baixar, toque no arquivo; o Android pede para permitir a instalação.
      </p>
      <a href={versao.apk} className={`${buttonClass('secondary', 'sm')} mt-3`}>
        Baixar o APK
      </a>
    </div>
  )
}
