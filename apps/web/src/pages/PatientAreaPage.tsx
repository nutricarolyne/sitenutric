import { formatDayMonth, formatShortDate, formatTime } from '@nutri/nucleo/dates'
import { upcomingAppointments } from '@nutri/nucleo/selectors'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { parseISO } from 'date-fns'
import { Camera, CalendarDays, House, LogOut, MapPin, MessageCircle, Printer, Salad, Smartphone, TrendingUp, Video, type LucideIcon } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { MealDiary } from '../components/diary/MealDiary'
import { EvolutionChart } from '../components/patients/EvolutionChart'
import { PlanDocument } from '../components/plans/PlanDocument'
import { BioimpedanceResult } from '../components/prontuario/BioimpedanceResult'
import { Button, buttonClass } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { TestModeBadge } from '../components/ui/TestModeBadge'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { contact } from '../config/site'
import { useAuth } from '../data/auth'
import { useProfile } from '../data/profile'
import { isInstalled } from '../lib/installApp'
import { useAppData } from '../data/store'
import { asset } from '../lib/asset'

type Tab = 'inicio' | 'dieta' | 'diario' | 'evolucao'

const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'inicio', label: 'Início', icon: House },
  { id: 'dieta', label: 'Dieta', icon: Salad },
  { id: 'diario', label: 'Diário', icon: Camera },
  { id: 'evolucao', label: 'Evolução', icon: TrendingUp },
]

/** Área da paciente: só leitura e só os dados dela. Anamnese e anotações clínicas ficam de fora. */
export function PatientAreaPage() {
  const { account, logout } = useAuth()
  const { patients, plans, appointments } = useAppData()
  // A aba fica no endereço (?aba=diario) para o app instalado abrir direto no diário.
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = tabs.find((item) => item.id === searchParams.get('aba'))?.id ?? 'inicio'
  const setTab = (id: Tab) => setSearchParams(id === 'inicio' ? {} : { aba: id }, { replace: true })

  const patient = patients.find((p) => p.id === account?.patientId)
  const profile = useProfile(patient?.ownerId)
  if (!patient) return <Navigate to="/login" replace />

  const firstName = patient.name.split(' ')[0]
  const diet = plans.find((plan) => plan.patientId === patient.id && plan.status === 'ativo')
  const next = upcomingAppointments(appointments, new Date()).find((a) => a.patientId === patient.id)
  const latest = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))[0]
  const whatsapp = whatsappLink(profile.phone ?? contact.phone, `Olá, ${profile.shortName}! Aqui é a ${firstName}.`)

  const pdfButton = diet && (
    <Link to={`/impressao/plano/${diet.id}`} target="_blank" className={buttonClass()}>
      <Printer className="size-4" aria-hidden />
      Imprimir ou PDF
    </Link>
  )

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line/60 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="flex min-w-0 items-center gap-2.5 font-bold tracking-tight">
            <img src={asset('/marca/logo.png')} alt="" className="h-9 w-auto shrink-0" />
            <span className="truncate font-display text-xl font-medium text-brand-900">{profile.fullName}</span>
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <TestModeBadge />
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="size-4" aria-hidden />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <section className="relative overflow-hidden rounded-3xl bg-linear-135 from-fill to-fill-hover p-6 text-white shadow-card md:p-7">
          {/* Círculos decorativos, como no painel da nutricionista. */}
          <span aria-hidden className="absolute -top-20 -right-12 size-56 rounded-full bg-white/[0.07]" />
          <span aria-hidden className="absolute -right-6 -bottom-24 size-44 rounded-full bg-lime/15" />
          <div className="relative">
            <h1 className="font-display text-3xl font-semibold">Olá, {firstName}!</h1>
            <p className="mt-1 text-sm text-white/80">Este é o seu espaço de acompanhamento.</p>
            {next && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-1.5 text-sm font-semibold">
                <CalendarDays className="size-4" aria-hidden />
                <span className="first-letter:uppercase">
                  Próxima consulta: {formatDayMonth(parseISO(next.start))}, às {formatTime(next.start)}
                </span>
              </p>
            )}
          </div>
        </section>

        <div role="tablist" aria-label="Seções da sua área" className="my-5 flex gap-1 rounded-2xl bg-surface p-1.5 shadow-card">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-semibold transition-colors sm:flex-row sm:gap-2 sm:text-sm ${
                tab === id ? 'bg-brand-100 text-brand-900' : 'text-muted hover:bg-brand-50 hover:text-ink'
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>

        {tab === 'inicio' && (
          <div className="grid gap-4">
            <SectionCard title="Próxima consulta" icon={CalendarDays}>
              {next ? (
                <div className="flex items-center gap-3 px-5 pb-2 md:px-6">
                  <div>
                    <p className="font-bold first-letter:uppercase">
                      {formatDayMonth(parseISO(next.start))}, às {formatTime(next.start)}
                    </p>
                    <p className="flex items-center gap-1.5 text-sm text-muted">
                      {next.mode === 'online' ? <Video className="size-3.5" aria-hidden /> : <MapPin className="size-3.5" aria-hidden />}
                      {next.mode === 'online' ? 'Online' : 'Presencial'}
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyState title="Nenhuma consulta marcada" />
              )}
            </SectionCard>

            <SectionCard title="Minha dieta" icon={Salad}>
              {diet ? (
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-2 md:px-6">
                  <p className="text-sm text-muted">Atualizada em {formatShortDate(diet.updatedAt.slice(0, 10))}</p>
                  <Button onClick={() => setTab('dieta')}>Ver minha dieta</Button>
                </div>
              ) : (
                <EmptyState title="Sua dieta ainda não foi liberada" />
              )}
            </SectionCard>

            <Card className="flex flex-wrap items-center justify-between gap-3 p-5 md:px-6">
              <div>
                <p className="font-bold">Alguma dúvida?</p>
                <p className="text-sm text-muted">Fale direto com a {profile.shortName} pelo WhatsApp.</p>
              </div>
              <a href={whatsapp} target="_blank" rel="noreferrer" className={buttonClass('secondary')}>
                <MessageCircle className="size-4" aria-hidden />
                Falar com a {profile.shortName}
              </a>
            </Card>

            {/* Some quando ela já abre pelo app instalado. */}
            {!isInstalled() && (
              <Card className="flex flex-wrap items-center justify-between gap-3 p-5 md:px-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                    <Smartphone className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-bold">Baixe seu app</p>
                    <p className="text-sm text-muted">Abra esta área direto pelo ícone no celular.</p>
                  </div>
                </div>
                <Link to="/app" className={buttonClass('secondary')}>
                  Como instalar
                </Link>
              </Card>
            )}
          </div>
        )}

        {tab === 'dieta' &&
          (diet ? (
            <Card className="p-5 md:p-8">
              <div className="mb-5 flex justify-end">{pdfButton}</div>
              <PlanDocument plan={diet} patientName={patient.name} />
            </Card>
          ) : (
            <Card>
              <EmptyState title="Sua dieta ainda não foi liberada" />
            </Card>
          ))}

        {tab === 'diario' && <MealDiary patient={patient} />}

        {tab === 'evolucao' && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
            <SectionCard title="Peso" icon={TrendingUp}>
              <EvolutionChart measurements={patient.measurements} valueKey="peso" unit="kg" />
            </SectionCard>
            <SectionCard title="Última avaliação">
              {latest ? (
                <div className="px-5 pb-2 md:px-6">
                  <p className="text-sm text-muted">Avaliação de {formatShortDate(latest.date)}</p>
                  <BioimpedanceResult patient={patient} measurement={latest} />
                </div>
              ) : (
                <EmptyState title="Nenhuma avaliação registrada" />
              )}
            </SectionCard>
          </div>
        )}
      </main>
    </div>
  )
}
