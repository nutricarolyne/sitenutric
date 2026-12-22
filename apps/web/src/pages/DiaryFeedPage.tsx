import { formatDate } from '@nutri/nucleo/dates'
import { formatNumber, normalizeText, pluralize } from '@nutri/nucleo/text'
import type { MealLog, Patient } from '@nutri/nucleo/types'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { CalendarDays, ChartPie, ChevronLeft, ChevronRight, Search, Sparkles, Sun, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { MealAnalysisView } from '../components/diary/MealAnalysisView'
import { MealVisual } from '../components/diary/MealVisual'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { FeedbackBox } from '../components/diary/FeedbackBox'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../data/auth'
import { isNew, markDiarySeen, useDiarySeen } from '../data/diarySeen'
import { useAppData } from '../data/store'

type Filter = 'novos' | 'hoje' | 'semana' | 'analise'

/** Cards de resumo: cada um filtra a grade e conta os registros que passam pela busca. */
const cards: { value: Filter; label: string; icon: LucideIcon; test: (log: MealLog, seenAt: string | null, now: Date) => boolean }[] = [
  { value: 'novos', label: 'Novos', icon: Sparkles, test: (log, seenAt) => isNew(log.createdAt, seenAt) },
  { value: 'hoje', label: 'Hoje', icon: Sun, test: (log, _, now) => differenceInCalendarDays(now, parseISO(log.createdAt)) === 0 },
  { value: 'semana', label: 'Últimos 7 dias', icon: CalendarDays, test: (log, _, now) => differenceInCalendarDays(now, parseISO(log.createdAt)) < 7 },
  { value: 'analise', label: 'Com análise da IA', icon: ChartPie, test: (log) => Boolean(log.analysis) },
]

const when = (log: MealLog) => formatDate(log.createdAt, "EEEE, d 'de' MMM 'às' HH:mm")

/** Tudo o que as pacientes postaram no diário, em fotos. Clicar abre a descrição e quem postou. */
export function DiaryFeedPage() {
  const { account } = useAuth()
  const { mealLogs, patients } = useAppData()
  const savedSeenAt = useDiarySeen(account?.id ?? '')
  // Guarda a visita anterior ao abrir, para marcar o que é novo durante esta visita.
  const [seenAt] = useState(savedSeenAt)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const now = new Date()

  // Abrir a página zera o número de novos no menu.
  useEffect(() => {
    if (account) markDiarySeen(account.id)
  }, [account])

  const patientOf = useMemo(() => new Map(patients.map((patient) => [patient.id, patient])), [patients])
  const matching = useMemo(() => {
    const term = normalizeText(query.trim())
    return [...mealLogs]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((log) => normalizeText(`${patientOf.get(log.patientId)?.name ?? ''} ${log.meal} ${log.note ?? ''}`).includes(term))
  }, [mealLogs, patientOf, query])
  const active = cards.find((card) => card.value === filter)
  const visible = active ? matching.filter((log) => active.test(log, seenAt, now)) : matching
  const openIndex = visible.findIndex((log) => log.id === openId)
  const open = openIndex >= 0 ? visible[openIndex] : undefined

  function clearFilters() {
    setQuery('')
    setFilter(null)
  }

  return (
    <>
      <PageHeader title="Diário das pacientes" subtitle="Fotos e registros que as suas pacientes enviam pela área delas. Clique numa foto para ver os detalhes." />

      <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {cards.map((card) => (
          <FilterCard
            key={card.value}
            label={card.label}
            count={matching.filter((log) => card.test(log, seenAt, now)).length}
            icon={card.icon}
            active={filter === card.value}
            onClick={() => setFilter(filter === card.value ? null : card.value)}
          />
        ))}
      </div>

      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filtrar por paciente, refeição ou descrição"
          aria-label="Filtrar registros do diário"
          className="h-11 w-full rounded-xl bg-surface pr-4 pl-10 text-sm shadow-card placeholder:text-muted"
        />
      </div>
      <p className="mb-3 text-sm text-muted" aria-live="polite">
        {pluralize(visible.length, 'registro', 'registros')}
        {active && ` · ${active.label.toLowerCase()}`}
      </p>

      {visible.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((log) => (
            <li key={log.id}>
              <PostTile log={log} patient={patientOf.get(log.patientId)} fresh={isNew(log.createdAt, seenAt)} onOpen={() => setOpenId(log.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          {mealLogs.length === 0 ? (
            <EmptyState title="Nenhuma paciente postou ainda">As pacientes registram refeições na área delas, na aba Diário.</EmptyState>
          ) : (
            <EmptyState title="Nenhum registro com esses filtros">
              <button type="button" onClick={clearFilters} className="cursor-pointer font-semibold text-brand-700 hover:underline">
                Limpar filtros
              </button>
            </EmptyState>
          )}
        </Card>
      )}

      <PostModal
        log={open}
        patient={open && patientOf.get(open.patientId)}
        position={open ? `${openIndex + 1} de ${visible.length}` : ''}
        onClose={() => setOpenId(null)}
        onPrevious={openIndex > 0 ? () => setOpenId(visible[openIndex - 1].id) : undefined}
        onNext={openIndex >= 0 && openIndex < visible.length - 1 ? () => setOpenId(visible[openIndex + 1].id) : undefined}
      />
    </>
  )
}

/** Card de resumo compacto: clicar filtra a grade; clicar de novo tira o filtro. */
function FilterCard({ label, count, icon: Icon, active, onClick }: { label: string; count: number; icon: LucideIcon; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors ${
        active ? 'bg-brand-50 ring-2 ring-brand-700' : 'bg-surface ring-1 ring-line hover:bg-canvas'
      }`}
    >
      <Icon className="size-4 shrink-0 text-brand-700" strokeWidth={1.75} aria-hidden />
      <span className="min-w-0 flex-1 text-sm leading-tight text-muted">{label}</span>
      <span className="text-lg font-bold tabular-nums">{count}</span>
    </button>
  )
}

function PostTile({ log, patient, fresh, onOpen }: { log: MealLog; patient?: Patient; fresh: boolean; onOpen: () => void }) {
  const name = patient?.name ?? 'Paciente'
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${log.meal} de ${name}, ${when(log)}. Abrir detalhes`}
      className="group block w-full cursor-pointer overflow-hidden rounded-2xl bg-surface text-left ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-card"
    >
      <span className="relative block aspect-square overflow-hidden">
        <MealVisual log={log} className="size-full transition-transform duration-300 group-hover:scale-[1.02]" />
        {fresh && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-brand-900 shadow-sm backdrop-blur">
            <span className="size-1.5 rounded-full bg-brand-700" aria-hidden />
            Novo
          </span>
        )}
        {log.analysis && (
          <span className="absolute right-2.5 bottom-2.5 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold tabular-nums shadow-sm backdrop-blur">{formatNumber(log.analysis.totals.kcal, 0)} kcal</span>
        )}
      </span>
      <span className="flex items-center gap-2.5 border-t border-line px-3 py-2.5">
        <span className="hidden shrink-0 sm:block">
          <Avatar name={name} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block text-xs leading-snug text-muted">
            {log.meal} · {formatDate(log.createdAt, "d 'de' MMM, HH:mm")}
          </span>
        </span>
      </span>
    </button>
  )
}

interface PostModalProps {
  log?: MealLog
  patient?: Patient
  position: string
  onClose: () => void
  onPrevious?: () => void
  onNext?: () => void
}

/** Detalhe do registro: foto, quem postou, quando, a descrição e a análise. Setas passam para o vizinho. */
function PostModal({ log, patient, position, onClose, onPrevious, onNext }: PostModalProps) {
  // As setas valem em qualquer ponto da janela aberta, inclusive com o foco no botão de fechar.
  useEffect(() => {
    if (!log) return
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'ArrowLeft' && onPrevious) onPrevious()
      if (event.key === 'ArrowRight' && onNext) onNext()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [log, onPrevious, onNext])

  return (
    <Modal open={Boolean(log)} onClose={onClose} title={log ? log.meal : ''} size="wide">
      {log && (
        <div className={`grid gap-5 ${log.photo ? 'md:grid-cols-[minmax(0,20rem)_1fr]' : ''}`}>
          {log.photo && <img src={log.photo} alt={`Foto do ${log.meal.toLowerCase()} de ${patient?.name ?? 'paciente'}`} className="aspect-square w-full rounded-2xl object-cover" />}
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <Avatar name={patient?.name ?? 'Paciente'} />
              <div className="min-w-0">
                <p className="truncate font-bold">{patient?.name ?? 'Paciente'}</p>
                <p className="text-xs text-muted first-letter:uppercase">Postou {when(log)}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="neutral">{log.meal}</Badge>
              {!log.photo && <Badge tone="neutral">Sem foto</Badge>}
              {!log.analysis && <Badge tone="neutral">Sem análise da IA</Badge>}
            </div>
            <h3 className="mt-4 text-sm font-semibold text-muted">Descrição</h3>
            <p className="mt-1">{log.note ?? <span className="text-muted">A paciente não escreveu nada.</span>}</p>
            <div className="mt-4">
              <FeedbackBox key={log.id} log={log} />
            </div>
            {patient && (
              <Link to={`/pacientes/${patient.id}?aba=diario`} className={`${buttonClass('secondary', 'sm')} mt-4`}>
                Abrir ficha da paciente
              </Link>
            )}
          </div>
          {/* A análise ocupa a largura toda: a tabela de nutrientes não cabe ao lado da foto. */}
          {log.analysis && (
            <div className="border-t border-line pt-4 md:col-span-2">
              <MealAnalysisView analysis={log.analysis} />
            </div>
          )}
          <div className="flex items-center justify-between gap-2 md:col-span-2">
            <Button variant="secondary" size="sm" onClick={onPrevious} aria-disabled={!onPrevious} className={onPrevious ? '' : 'cursor-not-allowed opacity-50'} title={onPrevious ? 'Registro anterior (seta para a esquerda)' : 'Este é o primeiro da lista'}>
              <ChevronLeft className="size-4" aria-hidden />
              Anterior
            </Button>
            <span className="text-xs text-muted">{position}</span>
            <Button variant="secondary" size="sm" onClick={onNext} aria-disabled={!onNext} className={onNext ? '' : 'cursor-not-allowed opacity-50'} title={onNext ? 'Próximo registro (seta para a direita)' : 'Este é o último da lista'}>
              Próximo
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
