import { Chat } from '../chat/Chat'
import { notificacaoDeTeste } from '../../lib/notificacoes'
import { itensDeCompra } from '@nutri/nucleo/compras'
import { bristolTypes } from '@nutri/nucleo/metodologia/intestino'
import { bristolInfo } from '@nutri/nucleo/rules'
import { formatDate, formatShortDate, formatTime } from '@nutri/nucleo/dates'
import { gestacaoHoje, iniciosDeCiclo, momentoDaPaciente, resumoDoCiclo } from '@nutri/nucleo/gestacao'
import { newId } from '@nutri/nucleo/ids'
import { dayKey, freeSlots, latestOf, logsOf } from '@nutri/nucleo/paciente'
import { appointmentsFor } from '@nutri/nucleo/selectors'
import type { AppointmentStatus, ShoppingItem } from '@nutri/nucleo/types'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { parseISO } from 'date-fns'
import { BellRing, BookOpen, CalendarDays, Check, ChefHat, KeyRound, Leaf, Link2, ListPlus, LogOut, MapPin, Plus, RotateCcw, ShoppingBasket, Smartphone, Trash2, TrendingUp, Video, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { DocumentList } from '../documentos/DocumentList'
import { entryStatus, methodLabels, money } from '../financeiro/Finance'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { contact } from '../../config/site'
import { useAuth } from '../../data/auth'
import { conectado } from '../../data/nuvem'
import { useAppData } from '../../data/store'
import { asset } from '../../lib/asset'
import { NOME_VERSAO_APP, verificarAgora } from '../../lib/atualizacao'
import { isInstalled } from '../../lib/installApp'
import { noApp } from '../../lib/nativo'
import { EvolutionChart } from '../patients/EvolutionChart'
import { series } from '../prontuario/EvolutionTab'
import { BioimpedanceResult } from '../prontuario/BioimpedanceResult'
import { Button, buttonClass } from '../ui/Button'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass, textareaClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { ThemeToggle } from '../ui/ThemeToggle'
import { WhatsAppIcon } from '../ui/WhatsAppIcon'
import { Chip, Panel, PanelTitle, Progress, SubHeader, Vazio, type PatientScreenProps } from './shared'

type Props = PatientScreenProps & { back: () => void }

const cleanName = (name: string) => name.replace(/\s*\(demo\)\s*/i, '')

// ============================================================
// Evolução
// ============================================================

export function EvolucaoScreen({ patient, back }: Props) {
  const latest = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))[0]
  // Só oferece as medidas que já foram registradas em pelo menos uma avaliação.
  const disponiveis = series.filter(({ key }) => patient.measurements.some((m) => typeof m.values[key] === 'number'))
  const [medida, setMedida] = useState('peso')
  const atual = disponiveis.find((s) => s.key === medida) ?? disponiveis[0] ?? series[0]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <SubHeader title="Minha evolução" eyebrow="Acompanhamento" onBack={back}>
        Avaliações e medidas que a sua nutricionista registrou.
      </SubHeader>
      <Panel>
        <PanelTitle icon={TrendingUp} title={atual.title.replace('Evolução do ', '').replace(/^./, (c) => c.toUpperCase())} />
        {disponiveis.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {disponiveis.map(({ key, title }) => (
              <Chip key={key} selected={atual.key === key} onClick={() => setMedida(key)}>
                {title.replace('Evolução do ', '').replace('% de ', '').replace(/^./, (c) => c.toUpperCase())}
              </Chip>
            ))}
          </div>
        )}
        <EvolutionChart measurements={patient.measurements} valueKey={atual.key} unit={atual.unit} />
      </Panel>
      <Panel>
        <PanelTitle title="Última avaliação" />
        {latest ? (
          <>
            <p className="text-sm text-muted">Avaliação de {formatShortDate(latest.date)}</p>
            <BioimpedanceResult patient={patient} measurement={latest} />
          </>
        ) : (
          <Vazio icon={TrendingUp} title="Nenhuma avaliação ainda">Depois da primeira consulta, suas medidas aparecem aqui.</Vazio>
        )}
      </Panel>
    </div>
  )
}

// ============================================================
// Lista de compras
// ============================================================

type Filter = 'todos' | 'comprar' | 'comprados'

export function ComprasScreen({ patient, diet, back }: Props) {
  const { patientLogs, addPatientLog, updatePatientLog } = useAppData()
  const confirm = useConfirm()
  const saved = latestOf(patientLogs, patient.id, 'compras')
  const items = saved?.data.items ?? []
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<Filter>('todos')
  const [picking, setPicking] = useState(false)
  const [editando, setEditando] = useState<string>()

  function save(next: ShoppingItem[]) {
    if (saved) updatePatientLog(saved.id, { items: next })
    else addPatientLog(patient.id, 'compras', dayKey(), { items: next })
  }

  function add(value: string, from?: string) {
    const clean = value.trim()
    if (!clean) return
    if (items.some((item) => item.text.toLowerCase() === clean.toLowerCase())) return void toast.info('Esse item já está na lista.')
    save([...items, { id: newId('item'), text: clean, done: false, from }])
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    add(text)
    setText('')
  }

  const doneCount = items.filter((item) => item.done).length
  const shown = items.filter((item) => (filter === 'todos' ? true : filter === 'comprados' ? item.done : !item.done))
  const meals = diet?.sections.filter((s) => s.kind === 'refeicao') ?? []

  return (
    <div className="grid gap-4">
      <SubHeader title="Lista de compras" eyebrow="Organize sua semana" onBack={back}>
        Seu planejamento, mais perto da prática. Monte a lista com os itens do plano e o que mais precisar.
      </SubHeader>

      <Panel>
        <div className="mb-2 flex items-baseline justify-between">
          <p className="font-bold">
            {doneCount}/{items.length} itens comprados
          </p>
          {items.length > 0 && (
            <button
              type="button"
              onClick={async () => (await confirm({ title: 'Recomeçar a lista?', message: 'Todos os itens voltam para “a comprar”.', confirmLabel: 'Recomeçar' })) && save(items.map((item) => ({ ...item, done: false })))}
              className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-brand-700"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Recomeçar
            </button>
          )}
        </div>
        <Progress value={items.length ? (doneCount / items.length) * 100 : 0} label="Itens comprados" />
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Adicionar item" aria-label="Novo item" className={`${inputClass} flex-1`} />
          <Button type="submit" variant="secondary" aria-label="Adicionar">
            <Plus className="size-4" aria-hidden />
          </Button>
        </form>
        {meals.length > 0 && (
          <button type="button" onClick={() => setPicking(true)} className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-700">
            <ListPlus className="size-4" aria-hidden />
            Adicionar itens do meu plano
          </button>
        )}
      </Panel>

      {items.length > 0 && (
        <div className="flex gap-2">
          {(
            [
              ['todos', 'Todos'],
              ['comprar', 'A comprar'],
              ['comprados', 'Comprados'],
            ] as [Filter, string][]
          ).map(([id, label]) => (
            <Chip key={id} selected={filter === id} onClick={() => setFilter(id)}>
              {label}
            </Chip>
          ))}
        </div>
      )}

      <Panel>
        {shown.length > 0 ? (
          <ul className="divide-y divide-line">
            {shown.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  aria-label={item.text}
                  onClick={() => save(items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}
                  className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full ring-2 ring-inset ${item.done ? 'bg-brand-700 text-white ring-brand-700 dark:text-canvas' : 'ring-brand-300'}`}
                >
                  {item.done && <Check className="size-4" aria-hidden />}
                </button>
                {editando === item.id ? (
                  <form
                    className="min-w-0 flex-1"
                    onSubmit={(event) => {
                      event.preventDefault()
                      const novo = String(new FormData(event.currentTarget).get('texto') ?? '').trim()
                      if (novo) save(items.map((i) => (i.id === item.id ? { ...i, text: novo } : i)))
                      setEditando(undefined)
                    }}
                  >
                    <input
                      name="texto"
                      defaultValue={item.text}
                      aria-label={`Novo nome de ${item.text}`}
                      ref={(el) => el?.focus()}
                      onBlur={(e) => e.currentTarget.form?.requestSubmit()}
                      onKeyDown={(e) => e.key === 'Escape' && (e.preventDefault(), setEditando(undefined))}
                      className={`${inputClass} h-9`}
                    />
                  </form>
                ) : (
                  <button type="button" onClick={() => setEditando(item.id)} title="Tocar para editar" className={`min-w-0 flex-1 cursor-text text-left text-sm ${item.done ? 'text-muted line-through' : 'font-semibold'}`}>
                    {item.text}
                    {item.from && <span className="block text-xs font-normal text-muted">{item.from}</span>}
                  </button>
                )}
                <button type="button" onClick={() => save(items.filter((i) => i.id !== item.id))} aria-label={`Tirar ${item.text}`} className="cursor-pointer p-2 text-muted hover:text-danger">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          items.length ? (
          <p className="text-sm text-muted">Nada neste filtro.</p>
        ) : (
          <Vazio icon={ShoppingBasket} title="Sua lista está vazia">Escreva um item acima ou toque em “Adicionar itens do meu plano”.</Vazio>
        )
        )}
      </Panel>

      <Modal open={picking} onClose={() => setPicking(false)} title="Itens do meu plano" size="wide">
        <p className="mb-3 text-sm text-muted">Toque no que quer comprar. As opções de cada refeição são alternativas: escolha as que vai usar na semana. Depois dá para ajustar o nome na lista.</p>
        <div className="grid max-h-[60vh] gap-4 overflow-y-auto">
          {meals.map((meal) => (
            <div key={meal.id}>
              <p className="mb-1.5 font-bold text-brand-900">{meal.title}</p>
              <div className="flex flex-wrap gap-2">
                {[...new Set(meal.groups.flatMap((group) => group.body.split('\n')).flatMap(itensDeCompra))]
                  .map((line, index) => {
                    const added = items.some((item) => item.text.toLowerCase() === line.toLowerCase())
                    return (
                      <Chip key={index} selected={added} onClick={() => !added && add(line, meal.title)}>
                        {added && <Check className="size-3.5" aria-hidden />}
                        <span className="text-left">{line}</span>
                      </Chip>
                    )
                  })}
              </div>
            </div>
          ))}
        </div>
        <Button className="mt-4 w-full" onClick={() => setPicking(false)}>
          Pronto
        </Button>
      </Modal>
    </div>
  )
}

// ============================================================
// Consultas: pedir horário, confirmar e cancelar
// ============================================================

const diasCurtos = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const statusLabels: Record<AppointmentStatus, string> = { solicitada: 'Pedido enviado, aguardando a Carolyne', agendada: 'Agendada: confirme sua presença', confirmada: 'Confirmada', concluida: 'Realizada', cancelada: 'Cancelada' }

export function ConsultasScreen({ patient, profile, back }: Props) {
  const { appointments, settings, busySlots, requestAppointment, myAppointment } = useAppData()
  const confirm = useConfirm()
  const now = Date.now()
  const mine = appointmentsFor(appointments, patient.id)
  const upcoming = mine.filter((a) => Date.parse(a.start) >= now && a.status !== 'cancelada' && a.status !== 'concluida').sort((a, b) => a.start.localeCompare(b.start))
  const past = mine.filter((a) => !upcoming.includes(a)).sort((a, b) => b.start.localeCompare(a.start))
  const agenda = settings.agenda
  const [picking, setPicking] = useState(false)
  const [slots, setSlots] = useState<Date[]>()
  const [chosen, setChosen] = useState<Date>()
  const [diaEscolhido, setDiaEscolhido] = useState<string>()
  const [mode, setMode] = useState(agenda.modes[0] ?? 'presencial')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = upcoming.some((a) => a.status === 'solicitada')

  async function openPicker() {
    setPicking(true)
    setChosen(undefined)
    setDiaEscolhido(undefined)
    setSlots(undefined)
    try {
      const from = new Date()
      const to = new Date(from.getTime() + (agenda.daysAhead + 1) * 86400000)
      setSlots(freeSlots(agenda, await busySlots(from, to)))
    } catch {
      setSlots([])
    }
  }

  async function send() {
    if (!chosen) return
    setBusy(true)
    const problem = await requestAppointment(patient.id, chosen, mode, note.trim() || undefined)
    setBusy(false)
    if (problem) return void toast.error(problem)
    toast.success('Pedido enviado! A Carolyne confirma o horário.')
    setPicking(false)
    setNote('')
  }

  async function act(id: string, action: 'confirmar' | 'cancelar') {
    if (action === 'cancelar' && !(await confirm({ title: 'Cancelar esta consulta?', message: 'O horário fica livre para outra paciente.', confirmLabel: 'Cancelar consulta', danger: true }))) return
    const problem = await myAppointment(id, action)
    if (problem) toast.error(problem)
    else toast.success(action === 'confirmar' ? 'Presença confirmada' : 'Consulta cancelada')
  }

  const byDay = new Map<string, Date[]>()
  for (const slot of slots ?? []) {
    const key = dayKey(slot)
    byDay.set(key, [...(byDay.get(key) ?? []), slot])
  }
  // Abre no primeiro dia com horário livre.
  const dia = diaEscolhido && byDay.has(diaEscolhido) ? diaEscolhido : [...byDay.keys()][0]

  return (
    <div className="grid gap-4">
      <SubHeader title="Minhas consultas" eyebrow="Agenda" onBack={back} />

      {upcoming.length > 0 ? (
        upcoming.map((a, index) => {
          const canCancel = a.status === 'solicitada' || Date.parse(a.start) - now > agenda.cancelHours * 3600000
          return (
            <Panel key={a.id}>
              <PanelTitle icon={CalendarDays} title={a.status === 'solicitada' ? 'Pedido de consulta' : index === 0 || upcoming[index - 1].status === 'solicitada' ? 'Próximo encontro' : 'Depois'} />
              <p className="font-bold first-letter:uppercase">{formatDate(parseISO(a.start), "EEEE, d 'de' MMMM")} · {formatTime(a.start)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                {a.mode === 'online' ? <Video className="size-4" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
                {a.mode === 'online' ? 'Online' : 'Presencial'} · {statusLabels[a.status]}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {a.status === 'agendada' && (
                  <Button onClick={() => void act(a.id, 'confirmar')}>
                    <Check className="size-4" aria-hidden />
                    Confirmar presença
                  </Button>
                )}
                {canCancel ? (
                  <Button variant="ghost" onClick={() => void act(a.id, 'cancelar')}>
                    {a.status === 'solicitada' ? 'Desistir do pedido' : 'Cancelar'}
                  </Button>
                ) : (
                  <a href={whatsappLink(profile.phone ?? contact.phone, `Olá, ${profile.shortName}! Preciso falar sobre a consulta de ${formatDate(parseISO(a.start), "d 'de' MMMM 'às' HH:mm")}.`)} target="_blank" rel="noreferrer" className={buttonClass('ghost')}>
                    <WhatsAppIcon className="size-4 text-[#128C4A] dark:text-[#25D366]" />
                    Falar sobre esta consulta
                  </a>
                )}
              </div>
              {!canCancel && <p className="mt-2 text-xs text-muted">Cancelamento pelo app até {agenda.cancelHours} h antes. Depois disso, fale com a {profile.shortName}.</p>}
            </Panel>
          )
        })
      ) : (
        <Panel>
          <Vazio icon={CalendarDays} title="Nenhuma consulta marcada">Peça um horário logo abaixo ou fale com a {profile.shortName}.</Vazio>
        </Panel>
      )}

      {!pending && (
        <Panel>
          <PanelTitle title="Pedir um horário" />
          {!picking ? (
            <>
              <p className="text-sm text-muted">Escolha um horário livre. O pedido vai para a {profile.shortName}, que confirma.</p>
              <Button className="mt-3" onClick={() => void openPicker()}>
                <CalendarDays className="size-4" aria-hidden />
                Ver horários livres
              </Button>
            </>
          ) : !slots ? (
            <p className="text-sm text-muted">Procurando horários…</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-muted">Não há horários livres nos próximos dias. Fale com a {profile.shortName} pelo WhatsApp.</p>
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
              {agenda.modes.length > 1 && (
                <div className="flex gap-2">
                  {agenda.modes.map((m) => (
                    <Chip key={m} selected={mode === m} onClick={() => setMode(m)}>
                      {m === 'online' ? 'Online' : 'Presencial'}
                    </Chip>
                  ))}
                </div>
              )}
              <div>
                <p className="mb-1.5 text-sm font-semibold">Escolha o dia</p>
                <div role="group" aria-label="Dias com horário livre" className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
                  {[...byDay.keys()].map((day) => {
                    const data = parseISO(day)
                    const marcado = dia === day
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={marcado}
                        aria-label={formatDate(data, "EEEE, d 'de' MMMM")}
                        onClick={() => (setDiaEscolhido(day), setChosen(undefined))}
                        className={`flex w-14 shrink-0 cursor-pointer snap-start flex-col items-center rounded-2xl py-2 ring-1 ring-inset ${marcado ? 'bg-fill text-white ring-fill' : 'ring-line hover:bg-brand-50'}`}
                      >
                        <span className={`text-[11px] font-semibold uppercase ${marcado ? 'text-white/80' : 'text-muted'}`}>{diasCurtos[data.getDay()]}</span>
                        <span className="text-lg font-bold tabular-nums">{formatDate(data, 'd')}</span>
                        <span className={`text-[11px] ${marcado ? 'text-white/80' : 'text-muted'}`}>{formatDate(data, 'MMM').replace('.', '')}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              {dia && (
                <div>
                  <p className="mb-1.5 text-sm font-semibold first-letter:uppercase">{formatDate(parseISO(dia), "EEEE, d 'de' MMMM")}</p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {(byDay.get(dia) ?? []).map((slot) => {
                      const marcado = chosen?.getTime() === slot.getTime()
                      return (
                        <button
                          key={slot.toISOString()}
                          type="button"
                          aria-pressed={marcado}
                          onClick={() => setChosen(slot)}
                          className={`h-10 cursor-pointer rounded-xl text-sm font-bold tabular-nums ring-1 ring-inset ${marcado ? 'bg-fill text-white ring-fill' : 'ring-line hover:bg-brand-50'}`}
                        >
                          {formatTime(slot)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              <Field label="Quer contar algo? (opcional)">
                <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className={inputClass} />
              </Field>
              <div className="flex gap-2">
                <Button disabled={!chosen || busy} onClick={() => void send()}>
                  {busy ? 'Enviando…' : chosen ? `Pedir ${formatDate(chosen, "d/MM 'às' HH:mm")}` : 'Escolha um horário'}
                </Button>
                <Button variant="ghost" onClick={() => setPicking(false)}>
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </Panel>
      )}

      {past.length > 0 && (
        <Panel>
          <PanelTitle title="Histórico" />
          <ul className="divide-y divide-line">
            {past.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>
                  {formatDate(parseISO(a.start), "d 'de' MMM")} · {a.type === 'primeira' ? 'Primeira consulta' : 'Retorno'}
                  <span className="block text-xs text-muted">{a.mode === 'online' ? 'Online' : 'Presencial'}</span>
                </span>
                <span className="text-xs font-semibold text-muted">{a.status === 'concluida' ? 'Realizada' : a.status === 'cancelada' ? 'Cancelada' : 'Passou'}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}

// ============================================================
// Ciclo e sintomas / Minha gestação
// ============================================================

const cycleSymptoms = ['Cólicas', 'Inchaço', 'Cansaço', 'Dor de cabeça', 'Alteração de apetite', 'Irritabilidade', 'Vontade de doce']
// Na gestação os incômodos mais comuns são outros; os registros usam o mesmo formato (tipo "ciclo").
const pregnancySymptoms = ['Enjoo', 'Vômito', 'Azia', 'Prisão de ventre', 'Inchaço', 'Cansaço', 'Aversão a algum alimento', 'Desejo por algum alimento']

export function CicloScreen({ patient, profile, back }: Props) {
  const { patientLogs, addPatientLog } = useAppData()
  const status = latestOf(patientLogs, patient.id, 'gestacao')
  const momento = momentoDaPaciente(patient.record, patientLogs, patient.id)
  // A resposta da própria paciente vale aqui; sem resposta, o que a nutricionista marcou.
  const pregnant = status ? status.data.pregnant : momento?.tipo === 'gestante'
  const porUltrassom = momento?.tipo === 'gestante' && momento.pelo === 'ultrassom' ? momento.dum : undefined
  const [lastPeriod, setLastPeriod] = useState(status?.data.lastPeriod ?? (momento?.tipo === 'gestante' ? momento.dum : '') ?? '')
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [menstruating, setMenstruating] = useState(false)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(dayKey())
  const allCycleLogs = logsOf(patientLogs, patient.id, 'ciclo')
  const history = allCycleLogs.slice(0, 8)
  const age = gestacaoHoje(porUltrassom ?? (lastPeriod || undefined))
  const ciclo = resumoDoCiclo(iniciosDeCiclo(allCycleLogs.filter((log) => log.data.menstruating).map((log) => log.date)))
  const options = pregnant ? pregnancySymptoms : cycleSymptoms

  const setPregnant = (value: boolean) => {
    setSymptoms([])
    addPatientLog(patient.id, 'gestacao', dayKey(), { pregnant: value, lastPeriod: value ? lastPeriod || undefined : undefined })
  }

  function saveCycle(event: FormEvent) {
    event.preventDefault()
    if (!symptoms.length && !note.trim() && !menstruating) return void toast.info('Marque algo ou escreva uma observação.')
    addPatientLog(patient.id, 'ciclo', date, { symptoms, note: note.trim() || undefined, menstruating: pregnant ? false : menstruating })
    toast.success('Registro salvo')
    setSymptoms([])
    setNote('')
    setMenstruating(false)
  }

  return (
    <div className="grid gap-4">
      <SubHeader title={pregnant ? 'Minha gestação' : 'Ciclo e sintomas'} eyebrow="Seu acompanhamento" onBack={back}>
        Registros para conversar com a {profile.shortName}. Não são diagnóstico.
      </SubHeader>

      <Panel>
        <p className="font-bold">Você está grávida atualmente?</p>
        <p className="text-sm text-muted">A resposta mostra as ferramentas certas para o seu momento. Os registros anteriores ficam guardados.</p>
        <div className="mt-3 flex gap-2">
          <Chip selected={!pregnant} onClick={() => pregnant && setPregnant(false)}>
            Não
          </Chip>
          <Chip selected={pregnant} onClick={() => !pregnant && setPregnant(true)}>
            Sim, estou grávida
          </Chip>
        </div>
      </Panel>

      {pregnant ? (
        <Panel>
          <PanelTitle title="Datação da gestação" />
          {porUltrassom ? (
            <p className="text-sm text-muted">Calculada pelo ultrassom que a {profile.shortName} registrou na sua ficha.</p>
          ) : (
            <Field label="Data da última menstruação (DUM)">
              <input type="date" value={lastPeriod} max={dayKey()} onChange={(e) => setLastPeriod(e.target.value)} className={inputClass} />
            </Field>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-brand-50 p-3">
              <p className="text-[11px] font-bold text-muted uppercase">Semanas</p>
              <p className="mt-1 font-display text-2xl text-brand-900">{age ? `${age.weeks}s ${age.days}d` : '—'}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3">
              <p className="text-[11px] font-bold text-muted uppercase">Trimestre</p>
              <p className="mt-1 font-display text-2xl text-brand-900">{age ? `${age.trimestre}º` : '—'}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3">
              <p className="text-[11px] font-bold text-muted uppercase">Parto previsto</p>
              {/* Dia e mês grandes, ano embaixo: a data inteira não cabe na caixa no celular. */}
              <p className="mt-1 font-display text-2xl text-brand-900">{age ? formatDate(age.dueDate, 'dd/MM') : '—'}</p>
              {age && <p className="text-xs text-muted">{formatDate(age.dueDate, 'yyyy')}</p>}
            </div>
          </div>
          {!porUltrassom && (
            <>
              {lastPeriod && !age && <p className="mt-2 text-sm text-danger">Confira a data: ela precisa estar nos últimos 10 meses.</p>}
              <Button
                className="mt-4 w-full"
                disabled={!age || lastPeriod === status?.data.lastPeriod}
                onClick={() => {
                  addPatientLog(patient.id, 'gestacao', dayKey(), { pregnant: true, lastPeriod })
                  toast.success('Data salva')
                }}
              >
                Salvar data
              </Button>
              <p className="mt-3 text-xs text-muted">O cálculo pela DUM (DUM + 280 dias) é uma estimativa. A datação é revisada no acompanhamento, com o ultrassom quando houver.</p>
            </>
          )}
        </Panel>
      ) : (
        ciclo.ultimoInicio && (
          <Panel>
            <PanelTitle title="Seu ciclo" />
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-2xl bg-brand-50 p-3">
                <p className="text-[11px] font-bold text-muted uppercase">Última menstruação</p>
                <p className="mt-1 font-display text-2xl text-brand-900">{formatShortDate(ciclo.ultimoInicio)}</p>
              </div>
              <div className="rounded-2xl bg-brand-50 p-3">
                <p className="text-[11px] font-bold text-muted uppercase">Duração média</p>
                <p className="mt-1 font-display text-2xl text-brand-900">{ciclo.media ? `${ciclo.media} dias` : '—'}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              {ciclo.media
                ? `Pelos ${ciclo.ciclosContados} ${ciclo.ciclosContados === 1 ? 'ciclo registrado' : 'últimos ciclos registrados'}. Marque "Estou menstruada" nos dias da menstruação para a conta ficar certa.`
                : 'Marque "Estou menstruada" nos dias da menstruação. Com dois ciclos registrados, aparece a duração média.'}
            </p>
          </Panel>
        )
      )}

      <Panel>
        <PanelTitle title="Como você está hoje?" />
        <form onSubmit={saveCycle} className="grid gap-3">
          <Field label="Data">
            <input type="date" value={date} max={dayKey()} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </Field>
          {!pregnant && (
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={menstruating} onChange={(e) => setMenstruating(e.target.checked)} className="size-4.5 accent-fill" />
              Estou menstruada
            </label>
          )}
          <div>
            <p className="mb-2 text-sm font-semibold">O que você percebeu?</p>
            <div className="flex flex-wrap gap-2">
              {options.map((symptom) => (
                <Chip key={symptom} selected={symptoms.includes(symptom)} onClick={() => setSymptoms((list) => (list.includes(symptom) ? list.filter((s) => s !== symptom) : [...list, symptom]))}>
                  {symptom}
                </Chip>
              ))}
            </div>
          </div>
          <Field label={pregnant ? 'Observações (opcional, ex.: qual alimento enjoou)' : 'Observações (opcional)'}>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={textareaClass} />
          </Field>
          <Button type="submit">Salvar registro</Button>
        </form>
      </Panel>

      {history.length > 0 && (
        <Panel>
          <PanelTitle title="Registros recentes" />
          <ul className="divide-y divide-line text-sm">
            {history.map((log) => (
              <li key={log.id} className="py-2.5">
                <p className="font-semibold">
                  {formatShortDate(log.date)}
                  {log.data.menstruating && <span className="ml-2 text-xs text-brand-700">menstruada</span>}
                </p>
                <p className="text-muted">{[log.data.symptoms.join(', '), log.data.note].filter(Boolean).join(' · ') || 'Sem sintomas'}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}

// ============================================================
// Intestino e hábitos
// ============================================================

const gutSymptoms = ['Inchaço', 'Gases', 'Desconforto', 'Sem sintomas']

export function IntestinoScreen({ patient, back }: Props) {
  const { patientLogs, addPatientLog } = useAppData()
  const [bristol, setBristol] = useState<number>()
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [note, setNote] = useState('')
  const history = logsOf(patientLogs, patient.id, 'intestino').slice(0, 10)

  function save() {
    if (!bristol && !symptoms.length) return void toast.info('Escolha o tipo na escala ou um sintoma.')
    addPatientLog(patient.id, 'intestino', dayKey(), { bristol, symptoms, note: note.trim() || undefined })
    toast.success('Check-in salvo')
    setBristol(undefined)
    setSymptoms([])
    setNote('')
  }

  return (
    <div className="grid gap-4">
      <SubHeader title="Intestino e hábitos" eyebrow="Check-in do dia" onBack={back}>
        Registre só o que faz parte do seu acompanhamento.
      </SubHeader>
      <Panel>
        <PanelTitle title="Como foi o seu funcionamento intestinal?" />
        <p className="mb-2 text-sm text-muted">Escolha a figura que mais parece com o de hoje (escala de Bristol).</p>
        <div className="grid gap-1.5">
          {bristolTypes.map(({ type, image }) => {
            const marcado = bristol === type
            return (
              <button
                key={type}
                type="button"
                aria-pressed={marcado}
                onClick={() => setBristol(marcado ? undefined : type)}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl p-2 pr-3 text-left ring-1 transition-colors ring-inset ${marcado ? 'bg-brand-50 ring-2 ring-brand-700' : 'ring-line hover:bg-brand-50'}`}
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-canvas">
                  <img src={asset(image)} alt="" className="size-10 object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">Tipo {type}</span>
                  <span className="block text-xs text-muted">{bristolInfo[type]?.description}</span>
                </span>
                {marcado && <Check className="size-5 shrink-0 text-brand-700" aria-hidden />}
              </button>
            )
          })}
        </div>
        <p className="mt-4 mb-2 text-sm font-semibold">Percebeu algum sintoma?</p>
        <div className="flex flex-wrap gap-2">
          {gutSymptoms.map((symptom) => (
            <Chip key={symptom} selected={symptoms.includes(symptom)} onClick={() => setSymptoms((list) => (list.includes(symptom) ? list.filter((s) => s !== symptom) : [...list, symptom]))}>
              {symptom}
            </Chip>
          ))}
        </div>
        <Field label="Observações (opcional)" className="mt-3">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={textareaClass} />
        </Field>
        <Button className="mt-3 w-full" onClick={save}>
          Salvar check-in
        </Button>
      </Panel>
      {history.length > 0 && (
        <Panel>
          <PanelTitle title="Últimos check-ins" />
          <ul className="divide-y divide-line text-sm">
            {history.map((log) => (
              <li key={log.id} className="py-2.5">
                <p className="font-semibold">
                  {formatShortDate(log.date)} {log.data.bristol ? `· Bristol ${log.data.bristol}` : ''}
                </p>
                <p className="text-muted">{[log.data.symptoms.join(', '), log.data.note].filter(Boolean).join(' · ') || '—'}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}

// ============================================================
// Contato
// ============================================================

export function ContatoScreen({ patient, profile, back }: Props) {
  const whatsapp = whatsappLink(profile.phone ?? contact.phone, `Olá, ${profile.shortName}! Aqui é a ${cleanName(patient.name).split(' ')[0]}.`)
  return (
    <div className="grid gap-3">
      <SubHeader title={`Conversa com a ${profile.shortName}`} eyebrow="Contato" onBack={back}>
        Tire dúvidas sobre o plano, substituições ou a próxima consulta.
      </SubHeader>
      <Chat
        patientId={patient.id}
        as="paciente"
        otherName={`a ${profile.shortName}`}
        heightClass="h-[calc(100dvh-24rem)] min-h-64"
        sugestoes={['Posso trocar um alimento do plano?', 'Tenho uma dúvida sobre a consulta', 'Comi fora do plano hoje']}
        empty={
          <>
            <p className="font-semibold text-ink">Fale com a {profile.shortName} por aqui</p>
            <p className="mt-1">Ela responde no horário de atendimento. Você recebe um aviso quando a resposta chegar.</p>
          </>
        }
      />
      <a href={whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-3xl bg-surface p-3.5 shadow-card ring-1 ring-line ring-inset">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#128C4A] dark:text-[#25D366]">
          <WhatsAppIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">Prefere o WhatsApp?</span>
          <span className="block text-xs text-muted">Abrir conversa com a {profile.shortName}</span>
        </span>
        <span className="text-sm font-semibold text-brand-700">Abrir</span>
      </a>
      <p className="px-2 text-center text-xs text-muted">Este espaço não é um canal de emergência. Em caso de urgência, procure um serviço de saúde ou ligue 192 (SAMU).</p>
    </div>
  )
}

// ============================================================
// Perfil
// ============================================================

export function PerfilScreen({ patient, back }: Props) {
  const { account, logout } = useAuth()
  const { completeProfile } = useAppData()
  const [preferredName, setPreferredName] = useState(patient.preferredName ?? '')
  const [birthDate, setBirthDate] = useState(patient.birthDate ?? '')
  const [phone, setPhone] = useState(patient.phone ?? '')
  const [newsletter, setNewsletter] = useState(false)
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    await completeProfile(patient.id, { preferredName: preferredName.trim(), birthDate, phone: phone.trim(), newsletter })
    setBusy(false)
  }

  return (
    <div className="grid gap-4">
      <SubHeader title="Meu perfil" eyebrow="Conta" onBack={back} />
      <Panel>
        <p className="font-bold">{cleanName(patient.name)}</p>
        <p className="text-sm text-muted">{account?.email}</p>
        <form onSubmit={(e) => void save(e)} className="mt-4 grid gap-3">
          <Field label="Como prefere ser chamada">
            <input value={preferredName} onChange={(e) => setPreferredName(e.target.value)} maxLength={60} className={inputClass} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data de nascimento">
              <input type="date" value={birthDate} max={dayKey()} onChange={(e) => setBirthDate(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Celular / WhatsApp">
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(31) 90000-0000" className={inputClass} />
            </Field>
          </div>
          <label className="flex cursor-pointer items-start gap-2 text-sm">
            <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="mt-0.5 size-4.5 accent-fill" />
            Quero receber novidades e conteúdos da Carolyne por e-mail
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? 'Salvando…' : 'Salvar meus dados'}
          </Button>
          <p className="text-xs text-muted">Nome completo, CPF e dados do atendimento são corrigidos pela nutricionista.</p>
        </form>
      </Panel>
      <Panel>
        <ul className="divide-y divide-line">
          <li className="flex items-center justify-between py-2">
            <span className="text-sm font-semibold">Tema claro ou escuro</span>
            <ThemeToggle />
          </li>
          {conectado && (
            <li>
              <Link to="/nova-senha" className="flex items-center gap-2 py-3 text-sm font-semibold">
                <KeyRound className="size-4 text-brand-700" aria-hidden />
                Trocar minha senha
              </Link>
            </li>
          )}
          {!isInstalled() && (
            <li>
              <Link to="/app" className="flex items-center gap-2 py-3 text-sm font-semibold">
                <Smartphone className="size-4 text-brand-700" aria-hidden />
                Instalar o app no celular
              </Link>
            </li>
          )}
          {noApp && (
            <li>
              <button
                type="button"
                onClick={() => void notificacaoDeTeste().then((ok) => (ok ? toast.success('Notificação enviada. Confira na barra do celular.') : toast.error('Permita as notificações do Deméter App nas configurações do celular.')))}
                className="flex w-full cursor-pointer items-center gap-2 py-3 text-sm font-semibold"
              >
                <BellRing className="size-4 text-brand-700" aria-hidden />
                Testar notificações
              </button>
            </li>
          )}
          {noApp && (
            <li>
              <button type="button" onClick={() => void verificarAgora()} className="flex w-full cursor-pointer items-center gap-2 py-3 text-sm font-semibold">
                <RotateCcw className="size-4 text-brand-700" aria-hidden />
                Verificar atualizações
                <span className="ml-auto text-xs font-normal text-muted">versão {NOME_VERSAO_APP}</span>
              </button>
            </li>
          )}
          <li>
            <button type="button" onClick={logout} className="flex w-full cursor-pointer items-center gap-2 py-3 text-sm font-semibold text-danger">
              <LogOut className="size-4" aria-hidden />
              Sair da conta
            </button>
          </li>
        </ul>
      </Panel>
    </div>
  )
}

// ============================================================
// Exames e documentos, materiais, pagamentos
// ============================================================

export function ExamesScreen({ patient, profile, back }: Props) {
  return (
    <div className="grid gap-4">
      <SubHeader title="Exames e documentos" eyebrow="Arquivos" onBack={back}>
        Envie os seus exames e veja os documentos que a {profile.shortName} compartilhou.
      </SubHeader>
      <Panel>
        <DocumentList patientId={patient.id} as="paciente" />
      </Panel>
    </div>
  )
}

const kindIcon = { orientacao: Leaf, receita: ChefHat, guia: BookOpen, link: Link2 }

export function MateriaisScreen({ profile, back }: Props) {
  const { materials } = useAppData()
  const [open, setOpen] = useState<string>()
  const list = materials.filter((m) => m.published)
  return (
    <div className="grid gap-4">
      <SubHeader title="Materiais" eyebrow={`Da ${profile.shortName} para você`} onBack={back}>
        Orientações, receitas e guias para o seu dia a dia.
      </SubHeader>
      {list.length === 0 && (
        <Panel>
          <Vazio icon={BookOpen} title="Nenhum material ainda">Quando a {profile.shortName} publicar receitas e guias, eles aparecem aqui.</Vazio>
        </Panel>
      )}
      {list.map((m) => (
        <Panel key={m.id}>
          <button type="button" onClick={() => setOpen(open === m.id ? undefined : m.id)} className="flex w-full cursor-pointer items-center gap-3 text-left">
            {(() => {
              const Icon = kindIcon[m.kind]
              return (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon className="size-5" aria-hidden />
                </span>
              )
            })()}
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{m.title}</span>
              <span className="block text-xs text-muted">{m.kind === 'receita' ? 'Receita' : m.kind === 'guia' ? 'Guia' : m.kind === 'link' ? 'Link' : 'Orientação'}</span>
            </span>
            <span className="text-sm font-semibold text-brand-700">{open === m.id ? 'Fechar' : 'Abrir'}</span>
          </button>
          {open === m.id && (
            <div className="mt-3 border-t border-line pt-3 text-sm">
              {m.text && <p className="whitespace-pre-line">{m.text}</p>}
              {m.link && (
                <a href={m.link} target="_blank" rel="noreferrer" className={`${buttonClass('secondary', 'sm')} mt-3`}>
                  Abrir link
                </a>
              )}
            </div>
          )}
        </Panel>
      ))}
    </div>
  )
}

export function PagamentosScreen({ patient, back }: Props) {
  const { entries } = useAppData()
  const mine = entries.filter((e) => e.patientId === patient.id).sort((a, b) => b.dueDate.localeCompare(a.dueDate))
  return (
    <div className="grid gap-4">
      <SubHeader title="Consultas e pagamentos" eyebrow="Financeiro" onBack={back}>
        Valores e vencimentos lançados pela nutricionista. Pagamentos são registrados por ela.
      </SubHeader>
      <Panel>
        {mine.length > 0 ? (
          <ul className="divide-y divide-line">
            {mine.map((e) => {
              const status = entryStatus(e)
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {e.description}
                      {e.installment && ` (${e.installment})`}
                    </span>
                    <span className={`block text-xs ${status.tone === 'danger' ? 'text-danger' : status.tone === 'good' ? 'text-good' : 'text-muted'}`}>
                      {status.label}
                      {e.method && ` · ${methodLabels[e.method]}`}
                    </span>
                  </span>
                  <span className="font-bold tabular-nums">{money(e.amountCents)}</span>
                  {e.paidAt && (
                    <Link to={`/impressao/recibo/${e.id}`} target="_blank" className="text-xs font-semibold text-brand-700">
                      Recibo
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <Vazio icon={Wallet} title="Nenhum pagamento registrado">Suas consultas pagas e os recibos aparecem aqui.</Vazio>
        )}
      </Panel>
    </div>
  )
}
