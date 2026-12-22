import { dayKey } from '@nutri/nucleo/paciente'
import { agendarAvisosDeConsulta, aoTocarNaNotificacao, avisarMensagem, renovarLembretes } from '../lib/notificacoes'
import { toast } from 'sonner'
import { Camera, Droplets, House, LayoutGrid, Salad, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { AguaScreen } from '../components/paciente/AguaScreen'
import { InicioScreen } from '../components/paciente/InicioScreen'
import { MaisScreen } from '../components/paciente/MaisScreen'
import { PlanoScreen } from '../components/paciente/PlanoScreen'
import { subScreens, type MainScreen, type Screen } from '../components/paciente/shared'
import { CicloScreen, ComprasScreen, ConsultasScreen, ContatoScreen, EvolucaoScreen, ExamesScreen, IntestinoScreen, MateriaisScreen, PagamentosScreen, PerfilScreen } from '../components/paciente/SubScreens'
import { MealDiary } from '../components/diary/MealDiary'
import { TestModeBadge } from '../components/ui/TestModeBadge'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { useAuth } from '../data/auth'
import { useProfile } from '../data/profile'
import { useAppData, quandoChegarMensagem } from '../data/store'
import { asset } from '../lib/asset'

const tabs: { id: MainScreen; label: string; icon: LucideIcon }[] = [
  { id: 'inicio', label: 'Início', icon: House },
  { id: 'plano', label: 'Plano', icon: Salad },
  { id: 'diario', label: 'Diário', icon: Camera },
  { id: 'agua', label: 'Água', icon: Droplets },
  { id: 'mais', label: 'Mais', icon: LayoutGrid },
]

const screens = new Set<string>([...tabs.map((t) => t.id), ...subScreens])
/** Endereços antigos (?aba=dieta, ?aba=evolucao) continuam abrindo a tela certa. */
const aliases: Record<string, Screen> = { dieta: 'plano' }

/**
 * Área da paciente, no formato de app (protótipo V12 da Carolyne): abas embaixo e o "Meu espaço" com o resto.
 * Só os dados dela; anamnese e anotações clínicas ficam de fora.
 */
export function PatientAreaPage() {
  const { account } = useAuth()
  const { patients, plans, appointments, addPatientLog } = useAppData()
  // A tela fica no endereço (?aba=diario) para o app instalado abrir direto no diário e o voltar do celular funcionar.
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('aba') ?? 'inicio'
  const screen = (aliases[requested] ?? (screens.has(requested) ? requested : 'inicio')) as Screen
  const go = (next: Screen) => setSearchParams(next === 'inicio' ? {} : { aba: next })
  // Tocar na aba Diário já oferece a câmera ou a galeria (components/diary/NovaRefeicao.tsx).
  const goTab = (next: MainScreen) => (next === 'diario' ? setSearchParams({ aba: 'diario', registrar: '1' }) : go(next))
  const back = () => go('mais')

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [screen])

  // Notificações do app: tocar num lembrete abre a tela dele; ao abrir, os lembretes são renovados.
  const patientId = account?.patientId
  useEffect(
    () =>
      aoTocarNaNotificacao(
        (tela) => setSearchParams({ aba: tela }),
        (ml) => patientId && addPatientLog(patientId, 'agua', dayKey(), { ml }),
      ),
    [setSearchParams, addPatientLog, patientId],
  )
  useEffect(() => void renovarLembretes().catch(() => undefined), [])

  // Resposta da nutricionista: notificação no celular se o app não está na frente; senão, um aviso na tela.
  const nomeDaNutri = useProfile(patients.find((p) => p.id === patientId)?.ownerId).shortName
  useEffect(() => {
    quandoChegarMensagem((m) => {
      if (m.author !== 'nutricionista' || m.patientId !== patientId) return
      if (document.visibilityState === 'hidden') void avisarMensagem(nomeDaNutri, m.text).catch(() => undefined)
      else if (new URLSearchParams(window.location.search).get('aba') !== 'contato') toast(`💬 ${nomeDaNutri}: ${m.text.slice(0, 80)}`, { action: { label: 'Abrir', onClick: () => setSearchParams({ aba: 'contato' }) } })
    })
    return () => quandoChegarMensagem(undefined)
  }, [patientId, nomeDaNutri, setSearchParams])
  const minhasConsultas = useMemo(
    () => appointments.filter((a) => a.patientId === patientId && (a.status === 'agendada' || a.status === 'confirmada')).map((a) => ({ id: a.id, start: a.start, mode: a.mode })),
    [appointments, patientId],
  )
  useEffect(() => void agendarAvisosDeConsulta(minhasConsultas).catch(() => undefined), [minhasConsultas])

  const patient = patients.find((p) => p.id === account?.patientId)
  const profile = useProfile(patient?.ownerId)
  if (!patient) return <Navigate to="/login" replace />

  const diet = plans.find((plan) => plan.patientId === patient.id && plan.status === 'ativo')
  const props = { patient, profile, diet, go, back }
  const active: MainScreen = (subScreens as string[]).includes(screen) ? 'mais' : (screen as MainScreen)

  return (
    <div className="min-h-dvh overflow-x-clip pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-20 border-b border-line/60 bg-canvas/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-2.5">
          <button type="button" onClick={() => go('inicio')} className="flex min-w-0 cursor-pointer items-center gap-2.5">
            <img src={asset('/marca/logo.png')} alt="" className="h-9 w-auto shrink-0" />
            <span className="min-w-0 text-left">
              <span className="block text-[10px] font-bold tracking-[0.14em] text-muted uppercase">Nutricionista</span>
              <span className="block truncate font-display text-lg leading-tight font-medium text-brand-900">{profile.fullName}</span>
            </span>
          </button>
          <div className="flex shrink-0 items-center gap-1">
            <TestModeBadge />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)] px-4 py-5">
        {screen === 'inicio' && <InicioScreen {...props} />}
        {screen === 'plano' && <PlanoScreen {...props} />}
        {screen === 'diario' && (
          <div className="grid gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Seu espaço de trocas</p>
              <h1 className="font-display text-3xl font-medium text-brand-900">Meu diário</h1>
              <p className="mt-1 text-sm text-muted">A vida real também faz parte do cuidado. Aqui não existe rotina perfeita. Só a {profile.shortName} vê os seus registros.</p>
            </div>
            <MealDiary patient={patient} />
          </div>
        )}
        {screen === 'agua' && <AguaScreen {...props} />}
        {screen === 'mais' && <MaisScreen {...props} />}
        {screen === 'evolucao' && <EvolucaoScreen {...props} />}
        {screen === 'compras' && <ComprasScreen {...props} />}
        {screen === 'consultas' && <ConsultasScreen {...props} />}
        {screen === 'ciclo' && <CicloScreen {...props} />}
        {screen === 'intestino' && <IntestinoScreen {...props} />}
        {screen === 'contato' && <ContatoScreen {...props} />}
        {screen === 'perfil' && <PerfilScreen {...props} />}
        {screen === 'exames' && <ExamesScreen {...props} />}
        {screen === 'materiais' && <MateriaisScreen {...props} />}
        {screen === 'pagamentos' && <PagamentosScreen {...props} />}
      </main>

      <nav aria-label="Navegação da área da paciente" className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <ul className="mx-auto flex max-w-2xl">
          {tabs.map(({ id, label, icon: Icon }) => (
            <li key={id} className="flex-1">
              <button
                type="button"
                aria-current={active === id ? 'page' : undefined}
                onClick={() => goTab(id)}
                className={`flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${active === id ? 'text-brand-900' : 'text-muted hover:text-ink'}`}
              >
                {id === 'diario' ? (
                  // O Diário fica no centro, em destaque: é o atalho para a câmera.
                  <span className={`-mt-7 mb-0.5 inline-flex size-14 items-center justify-center rounded-full bg-linear-135 from-fill to-fill-hover text-white shadow-card ring-4 ring-surface transition-transform active:scale-95 ${active === id ? 'scale-105' : ''}`}>
                    <Icon className="size-6" aria-hidden />
                  </span>
                ) : (
                  <span className={`inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active === id ? 'bg-brand-100' : ''}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                )}
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
