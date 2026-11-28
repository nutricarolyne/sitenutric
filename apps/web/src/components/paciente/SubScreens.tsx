import { bristolInfo } from '@nutri/nucleo/rules'
import { formatDate, formatShortDate, formatTime } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { dayKey, gestationalAge, latestOf, logsOf } from '@nutri/nucleo/paciente'
import { appointmentsFor } from '@nutri/nucleo/selectors'
import type { ShoppingItem } from '@nutri/nucleo/types'
import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { parseISO } from 'date-fns'
import { AtSign, CalendarDays, Check, KeyRound, ListPlus, LogOut, Mail, MapPin, MessageCircle, Plus, RotateCcw, Smartphone, Trash2, TrendingUp, Video } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { contact } from '../../config/site'
import { useAuth } from '../../data/auth'
import { conectado } from '../../data/nuvem'
import { useAppData } from '../../data/store'
import { NOME_VERSAO_APP, verificarAgora } from '../../lib/atualizacao'
import { isInstalled } from '../../lib/installApp'
import { noApp } from '../../lib/nativo'
import { EvolutionChart } from '../patients/EvolutionChart'
import { BioimpedanceResult } from '../prontuario/BioimpedanceResult'
import { Button, buttonClass } from '../ui/Button'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass, textareaClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Chip, Panel, PanelTitle, Progress, SubHeader, type PatientScreenProps } from './shared'

type Props = PatientScreenProps & { back: () => void }

const cleanName = (name: string) => name.replace(/\s*\(demo\)\s*/i, '')

// ============================================================
// Evolução
// ============================================================

export function EvolucaoScreen({ patient, back }: Props) {
  const latest = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))[0]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <SubHeader title="Minha evolução" eyebrow="Acompanhamento" onBack={back}>
        Avaliações e medidas que a sua nutricionista registrou.
      </SubHeader>
      <Panel>
        <PanelTitle icon={TrendingUp} title="Peso" />
        <EvolutionChart measurements={patient.measurements} valueKey="peso" unit="kg" />
      </Panel>
      <Panel>
        <PanelTitle title="Última avaliação" />
        {latest ? (
          <>
            <p className="text-sm text-muted">Avaliação de {formatShortDate(latest.date)}</p>
            <BioimpedanceResult patient={patient} measurement={latest} />
          </>
        ) : (
          <p className="text-sm text-muted">Nenhuma avaliação registrada ainda.</p>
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
                <span className={`min-w-0 flex-1 text-sm ${item.done ? 'text-muted line-through' : 'font-semibold'}`}>
                  {item.text}
                  {item.from && <span className="block text-xs font-normal text-muted">{item.from}</span>}
                </span>
                <button type="button" onClick={() => save(items.filter((i) => i.id !== item.id))} aria-label={`Tirar ${item.text}`} className="cursor-pointer p-2 text-muted hover:text-danger">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{items.length ? 'Nada neste filtro.' : 'Sua lista está vazia. Adicione itens acima ou a partir do seu plano.'}</p>
        )}
      </Panel>

      <Modal open={picking} onClose={() => setPicking(false)} title="Itens do meu plano" size="wide">
        <p className="mb-3 text-sm text-muted">Toque no que quer comprar. As opções de cada refeição são alternativas: escolha as que vai usar na semana.</p>
        <div className="grid max-h-[60vh] gap-4 overflow-y-auto">
          {meals.map((meal) => (
            <div key={meal.id}>
              <p className="mb-1.5 font-bold text-brand-900">{meal.title}</p>
              <div className="flex flex-wrap gap-2">
                {meal.groups
                  .flatMap((group) => group.body.split('\n').map((line) => line.trim()))
                  .filter((line) => line && line.length < 160)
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
// Consultas
// ============================================================

const statusLabels = { agendada: 'Agendada', confirmada: 'Confirmada', concluida: 'Realizada', cancelada: 'Cancelada' }

export function ConsultasScreen({ patient, profile, back }: Props) {
  const { appointments } = useAppData()
  const now = Date.now()
  const mine = appointmentsFor(appointments, patient.id)
  const upcoming = mine.filter((a) => Date.parse(a.start) >= now && a.status !== 'cancelada' && a.status !== 'concluida').sort((a, b) => a.start.localeCompare(b.start))
  const past = mine.filter((a) => !upcoming.includes(a)).sort((a, b) => b.start.localeCompare(a.start))
  const next = upcoming[0]
  const ask = (text: string) => whatsappLink(profile.phone ?? contact.phone, text)

  return (
    <div className="grid gap-4">
      <SubHeader title="Minhas consultas" eyebrow="Agenda" onBack={back} />
      <Panel>
        <PanelTitle icon={CalendarDays} title="Próximo encontro" />
        {next ? (
          <>
            <p className="font-bold first-letter:uppercase">{formatDate(parseISO(next.start), "EEEE, d 'de' MMMM")} · {formatTime(next.start)}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              {next.mode === 'online' ? <Video className="size-4" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
              {next.mode === 'online' ? 'Online' : 'Presencial'} · {statusLabels[next.status]}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={ask(`Olá, ${profile.shortName}! Preciso remarcar a consulta de ${formatDate(parseISO(next.start), "d 'de' MMMM 'às' HH:mm")}.`)} target="_blank" rel="noreferrer" className={buttonClass('secondary')}>
                Pedir para remarcar
              </a>
              <a href={ask(`Olá, ${profile.shortName}! Não vou conseguir ir à consulta de ${formatDate(parseISO(next.start), "d 'de' MMMM 'às' HH:mm")}.`)} target="_blank" rel="noreferrer" className={buttonClass('ghost')}>
                Avisar que não vou
              </a>
            </div>
            <p className="mt-2 text-xs text-muted">Os pedidos vão pelo WhatsApp e a {profile.shortName} confirma o novo horário.</p>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">Nenhuma consulta marcada.</p>
            <a href={ask(`Olá, ${profile.shortName}! Gostaria de marcar uma consulta.`)} target="_blank" rel="noreferrer" className={`${buttonClass('secondary')} mt-3`}>
              Pedir um horário
            </a>
          </>
        )}
      </Panel>
      {past.length > 0 && (
        <Panel>
          <PanelTitle title="Histórico" />
          <ul className="divide-y divide-line">
            {past.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>
                  🗓️ {formatDate(parseISO(a.start), "d 'de' MMM")} · {a.type === 'primeira' ? 'Primeira consulta' : 'Retorno'}
                  <span className="block text-xs text-muted">{a.mode === 'online' ? 'Online' : 'Presencial'}</span>
                </span>
                <span className="text-xs font-semibold text-muted">{statusLabels[a.status]}</span>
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

export function CicloScreen({ patient, profile, back }: Props) {
  const { patientLogs, addPatientLog } = useAppData()
  const status = latestOf(patientLogs, patient.id, 'gestacao')
  const pregnant = status?.data.pregnant ?? false
  const [lastPeriod, setLastPeriod] = useState(status?.data.lastPeriod ?? '')
  const [symptoms, setSymptoms] = useState<string[]>([])
  const [menstruating, setMenstruating] = useState(false)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(dayKey())
  const history = logsOf(patientLogs, patient.id, 'ciclo').slice(0, 8)
  const age = lastPeriod ? gestationalAge(lastPeriod) : undefined

  const setPregnant = (value: boolean) => addPatientLog(patient.id, 'gestacao', dayKey(), { pregnant: value, lastPeriod: value ? lastPeriod || undefined : undefined })

  function saveCycle(event: FormEvent) {
    event.preventDefault()
    if (!symptoms.length && !note.trim() && !menstruating) return void toast.info('Marque algo ou escreva uma observação.')
    addPatientLog(patient.id, 'ciclo', date, { symptoms, note: note.trim() || undefined, menstruating })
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
          <Field label="Data da última menstruação (DUM)">
            <input type="date" value={lastPeriod} max={dayKey()} onChange={(e) => setLastPeriod(e.target.value)} className={inputClass} />
          </Field>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-brand-50 p-3">
              <p className="text-xs font-bold text-muted uppercase">Idade gestacional</p>
              <p className="mt-1 font-display text-2xl text-brand-900">{age ? `${age.weeks}s ${age.days}d` : '—'}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-3">
              <p className="text-xs font-bold text-muted uppercase">Data provável do parto</p>
              <p className="mt-1 font-display text-2xl text-brand-900">{age ? formatShortDate(age.dueDate) : '—'}</p>
            </div>
          </div>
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
        </Panel>
      ) : (
        <Panel>
          <PanelTitle title="Como você está hoje?" />
          <form onSubmit={saveCycle} className="grid gap-3">
            <Field label="Data">
              <input type="date" value={date} max={dayKey()} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            </Field>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={menstruating} onChange={(e) => setMenstruating(e.target.checked)} className="size-4.5 accent-fill" />
              Estou menstruada
            </label>
            <div>
              <p className="mb-2 text-sm font-semibold">O que você percebeu?</p>
              <div className="flex flex-wrap gap-2">
                {cycleSymptoms.map((symptom) => (
                  <Chip key={symptom} selected={symptoms.includes(symptom)} onClick={() => setSymptoms((list) => (list.includes(symptom) ? list.filter((s) => s !== symptom) : [...list, symptom]))}>
                    {symptom}
                  </Chip>
                ))}
              </div>
            </div>
            <Field label="Observações (opcional)">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={textareaClass} />
            </Field>
            <Button type="submit">Salvar registro</Button>
          </form>
        </Panel>
      )}

      {!pregnant && history.length > 0 && (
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
        <p className="mb-2 text-sm text-muted">Escala de Bristol</p>
        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={bristol === type}
              onClick={() => setBristol(bristol === type ? undefined : type)}
              className={`h-11 cursor-pointer rounded-xl font-bold ring-1 ring-inset ${bristol === type ? 'bg-brand-700 text-white ring-brand-700 dark:text-canvas' : 'ring-line hover:bg-brand-50'}`}
            >
              {type}
            </button>
          ))}
        </div>
        {bristol && <p className="mt-2 text-sm text-muted">Tipo {bristol}: {bristolInfo[bristol]?.description}</p>}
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
    <div className="grid gap-4">
      <SubHeader title="Contato" eyebrow="Acompanhamento" onBack={back} />
      <Panel className="text-center">
        <p className="font-display text-2xl text-brand-900">Fale com a {profile.shortName}</p>
        <p className="mt-1 text-sm text-muted">Dúvidas sobre o plano, substituições ou a próxima consulta.</p>
        <a href={whatsapp} target="_blank" rel="noreferrer" className={`${buttonClass()} mt-4 w-full`}>
          <MessageCircle className="size-4" aria-hidden />
          Abrir o WhatsApp
        </a>
        <div className="mt-3 grid gap-2 text-sm">
          <a href={`mailto:${contact.email}`} className="inline-flex items-center justify-center gap-1.5 font-semibold text-brand-700">
            <Mail className="size-4" aria-hidden />
            {contact.email}
          </a>
          <a href={`https://instagram.com/${contact.instagram}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 font-semibold text-brand-700">
            <AtSign className="size-4" aria-hidden />
            {contact.instagram}
          </a>
        </div>
      </Panel>
      <Panel className="bg-warn-soft text-warn">
        <p className="text-sm">Este espaço não é um canal de emergência. Em caso de urgência, procure um serviço de saúde ou ligue 192 (SAMU).</p>
      </Panel>
    </div>
  )
}

// ============================================================
// Perfil
// ============================================================

export function PerfilScreen({ patient, back }: Props) {
  const { account, logout } = useAuth()
  return (
    <div className="grid gap-4">
      <SubHeader title="Meu perfil" eyebrow="Conta" onBack={back} />
      <Panel>
        <p className="font-bold">{cleanName(patient.name)}</p>
        <p className="text-sm text-muted">{account?.email}</p>
        {patient.phone && <p className="text-sm text-muted">{patient.phone}</p>}
        <p className="mt-2 text-xs text-muted">Para corrigir os seus dados, fale com a nutricionista.</p>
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
