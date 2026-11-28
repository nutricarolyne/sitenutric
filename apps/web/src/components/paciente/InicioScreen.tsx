import { formatDate, formatTime } from '@nutri/nucleo/dates'
import { dayKey, logsOf, myWaterGoal, waterGoalFromPlan, waterOn } from '@nutri/nucleo/paciente'
import { CopoDoDia } from './aguaDesenhos'
import { upcomingAppointments } from '@nutri/nucleo/selectors'
import { parseISO } from 'date-fns'
import { ArrowRight, CalendarDays, Camera, MessageCircle, ShoppingBasket, Smartphone } from 'lucide-react'
import { Link } from 'react-router'
import { useAppData } from '../../data/store'
import { isInstalled } from '../../lib/installApp'
import { buttonClass } from '../ui/Button'
import { MealIcon, Panel, PanelTitle, Progress, type PatientScreenProps } from './shared'

export function InicioScreen({ patient, profile, diet, go }: PatientScreenProps) {
  const { appointments, patientLogs, messages } = useAppData()
  const today = dayKey()
  const firstName = patient.name.replace(/\s*\(demo\)\s*/i, '').split(' ')[0]
  const next = upcomingAppointments(appointments, new Date()).find((a) => a.patientId === patient.id)
  const meals = diet?.sections.filter((s) => s.kind === 'refeicao') ?? []
  const done = new Set(logsOf(patientLogs, patient.id, 'refeicao').filter((log) => log.date === today).map((log) => log.data.sectionId))
  const water = waterOn(patientLogs, patient.id, today)
  const goal = waterGoalFromPlan(diet)
  const metaAgua = myWaterGoal(patientLogs, patient.id) ?? goal?.ml
  const naoLidas = messages.filter((m) => m.patientId === patient.id && m.author === 'nutricionista' && !m.readAt).length

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">{formatDate(new Date(), "EEEE · d 'de' MMMM")}</p>
        <h1 className="mt-1 font-display text-3xl font-medium text-brand-900">Bom ter você por aqui, {firstName}.</h1>
        <p className="mt-1 text-sm text-muted">Seu cuidado acontece nas pequenas escolhas de todos os dias.</p>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-linear-135 from-fill to-fill-hover p-6 text-white shadow-card">
        <span aria-hidden className="absolute -top-16 -right-10 size-48 rounded-full bg-white/[0.08]" />
        <span aria-hidden className="absolute -right-4 -bottom-20 size-40 rounded-full bg-white/[0.06]" />
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.14em] text-white/75 uppercase">Seu acompanhamento</p>
          <p className="mt-2 font-display text-2xl">Um espaço para cuidar de você, no seu ritmo.</p>
          <button type="button" onClick={() => go('plano')} className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-brand-900">
            {diet ? 'Acessar meu plano' : 'Ver meu plano'}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </section>

      <Panel>
        <PanelTitle icon={CalendarDays} title="Próximo encontro" action={<button type="button" onClick={() => go('consultas')} className="cursor-pointer text-sm font-semibold text-brand-700">Consultas</button>} />
        {next ? (
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-50 text-brand-900">
              <span className="text-xl leading-none font-bold">{formatDate(parseISO(next.start), 'dd')}</span>
              <span className="text-xs font-bold uppercase">{formatDate(parseISO(next.start), 'MMM')}</span>
            </div>
            <div>
              <p className="font-bold">{next.type === 'primeira' ? 'Primeira consulta' : 'Consulta de acompanhamento'}</p>
              <p className="text-sm text-muted first-letter:uppercase">
                {formatDate(parseISO(next.start), 'EEEE')} · {formatTime(next.start)} · {next.mode === 'online' ? 'Online' : 'Presencial'}
              </p>
              <p className="mt-1 text-xs font-semibold text-brand-700">{next.status === 'confirmada' ? 'Confirmada' : next.status === 'solicitada' ? 'Pedido enviado' : 'Agendada: confirme no app'}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">Nenhuma consulta marcada. Fale com a {profile.shortName} para agendar.</p>
        )}
      </Panel>

      <Panel>
        <PanelTitle title="Sua rotina de hoje" action={diet && <span className="text-sm text-muted">{done.size} de {meals.length} momentos</span>} />
        {diet && meals.length > 0 ? (
          <>
            <Progress value={(done.size / meals.length) * 100} label="Refeições feitas hoje" />
            <ul className="mt-3 grid gap-2">
              {meals.slice(0, 4).map((meal) => (
                <li key={meal.id} className="flex items-center gap-3 rounded-2xl bg-canvas/60 px-3 py-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <MealIcon title={meal.title} className="size-4.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{meal.title}</span>
                  {done.has(meal.id) && <span className="text-xs font-bold text-good">Feita</span>}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => go('plano')} className="mt-3 cursor-pointer text-sm font-semibold text-brand-700">Ver o dia completo</button>
            <p className="mt-2 text-xs text-muted">Acompanhe o seu planejamento sem transformar o dia numa lista de cobranças.</p>
          </>
        ) : (
          <p className="text-sm text-muted">Seu plano aparece aqui assim que a {profile.shortName} publicar.</p>
        )}
      </Panel>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => go('agua')} className="flex cursor-pointer flex-col rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line ring-inset">
          <span className="flex items-start justify-between gap-2">
            <span>
              <p className="text-xs font-bold tracking-wide text-muted uppercase">Hidratação</p>
              <p className="font-bold">{(water / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L hoje</p>
            </span>
            <CopoDoDia nivel={metaAgua ? water / metaAgua : 0} className="h-12 w-11 shrink-0 text-brand-700" />
          </span>
          {metaAgua ? (
            <>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-50">
                <div className="h-full rounded-full bg-sky-400 transition-[width] duration-500" style={{ width: `${Math.min(100, (water / metaAgua) * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted">Meta: {(metaAgua / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L</p>
            </>
          ) : (
            <p className="text-xs text-muted">Toque para registrar.</p>
          )}
        </button>
        <button type="button" onClick={() => go('diario')} className="cursor-pointer rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line ring-inset">
          <Camera className="size-6 text-brand-700" aria-hidden />
          <p className="mt-2 text-xs font-bold tracking-wide text-muted uppercase">Diário</p>
          <p className="font-bold">Como foi hoje?</p>
          <p className="text-xs text-muted">Uma foto ou uma conquista.</p>
        </button>
        <button type="button" onClick={() => go('compras')} className="cursor-pointer rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line ring-inset">
          <ShoppingBasket className="size-6 text-brand-700" aria-hidden />
          <p className="mt-2 text-xs font-bold tracking-wide text-muted uppercase">Compras</p>
          <p className="font-bold">Minha lista</p>
          <p className="text-xs text-muted">Com os itens do plano.</p>
        </button>
        <button type="button" onClick={() => go('contato')} className="relative cursor-pointer rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line ring-inset">
          <MessageCircle className="size-6 text-brand-700" aria-hidden />
          {naoLidas > 0 && <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white" aria-label={`${naoLidas} mensagens novas`}>{naoLidas}</span>}
          <p className="mt-2 text-xs font-bold tracking-wide text-muted uppercase">Mensagens</p>
          <p className="font-bold">Falar com a {profile.shortName}</p>
          <p className="text-xs text-muted">{naoLidas ? 'Você tem resposta nova.' : 'Pelo chat do app.'}</p>
        </button>
      </div>

      {!isInstalled() && (
        <Panel className="flex flex-wrap items-center justify-between gap-3">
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
        </Panel>
      )}
    </div>
  )
}
