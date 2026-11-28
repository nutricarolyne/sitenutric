import { formatTime } from '@nutri/nucleo/dates'
import { dayKey, logsOf, waterGoalFromPlan, waterOn } from '@nutri/nucleo/paciente'
import { addDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Leaf, Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { LembreteAguaPanel } from './LembreteAgua'
import { CopoDoDia, DesenhoRecipiente, type Recipiente } from './aguaDesenhos'
import { Panel, PanelTitle, type PatientScreenProps } from './shared'

const opcoes: { ml: number; tipo: Recipiente; label: string }[] = [
  { ml: 150, tipo: 'copo-pequeno', label: 'Copo pequeno' },
  { ml: 200, tipo: 'copo', label: 'Copo' },
  { ml: 300, tipo: 'copo-grande', label: 'Copo grande' },
  { ml: 500, tipo: 'garrafa', label: 'Garrafinha' },
]
const PASSO = 50
const MIN = 50
const MAX = 2000

const liters = (ml: number) => `${(ml / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`

/** Hidratação do dia. A meta é a que a nutricionista escreveu no plano; sem ela, não há meta inventada. */
export function AguaScreen({ patient, profile, diet }: PatientScreenProps) {
  const { patientLogs, addPatientLog, deletePatientLog } = useAppData()
  const [quantidade, setQuantidade] = useState(200)
  const today = dayKey()
  const total = waterOn(patientLogs, patient.id, today)
  const goal = waterGoalFromPlan(diet)
  const todayLogs = logsOf(patientLogs, patient.id, 'agua')
    .filter((log) => log.date === today)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  // Últimos 7 dias, de hoje para trás, para a hidratação diária.
  const semana = Array.from({ length: 7 }, (_, i) => {
    const dia = format(addDays(parseISO(today), i - 6), 'yyyy-MM-dd')
    return { dia, ml: waterOn(patientLogs, patient.id, dia) }
  })
  const referencia = goal?.ml ?? Math.max(1000, ...semana.map((d) => d.ml))
  const nivel = total / referencia

  const ajustar = (delta: number) => setQuantidade((q) => Math.max(MIN, Math.min(MAX, q + delta)))

  function adicionar() {
    addPatientLog(patient.id, 'agua', today, { ml: quantidade })
    toast.success(`${quantidade} ml adicionados`)
  }

  function retirar() {
    if (total <= 0) return void toast.error('Ainda não há água registrada hoje.')
    const ml = Math.min(quantidade, total)
    addPatientLog(patient.id, 'agua', today, { ml: -ml })
    toast.success(`${ml} ml retirados`)
  }

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Seu dia, no seu ritmo</p>
        <h1 className="font-display text-3xl font-medium text-brand-900">Minha hidratação</h1>
      </div>

      <Panel>
        <div className="flex items-center gap-4">
          <CopoDoDia nivel={nivel} className="h-36 w-32 shrink-0 text-brand-700" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-[0.12em] text-muted uppercase">Hoje</p>
            <p className="font-display text-4xl leading-tight text-brand-900">{liters(total)}</p>
            {goal ? (
              <>
                <p className="text-sm text-muted">de {goal.label}</p>
                <p className="mt-2 text-sm font-semibold text-brand-900">
                  {total >= goal.ml ? 'Meta do dia alcançada.' : `Faltam ${liters(goal.ml - total)}`}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">A {profile.shortName} ainda não definiu uma meta de água no seu plano.</p>
            )}
          </div>
        </div>
        {goal?.tip && <p className="mt-4 rounded-2xl bg-brand-50 px-3 py-2 text-sm text-brand-900">{goal.tip}</p>}
      </Panel>

      <Panel>
        <PanelTitle title="Adicionar ou retirar" />
        <div className="grid grid-cols-4 gap-2">
          {opcoes.map((item) => {
            const ativo = item.ml === quantidade
            return (
              <button
                key={item.ml}
                type="button"
                onClick={() => setQuantidade(item.ml)}
                aria-pressed={ativo}
                className={`flex cursor-pointer flex-col items-center rounded-2xl px-1 py-2.5 text-center ring-inset transition ${ativo ? 'bg-brand-50 text-brand-800 ring-2 ring-brand-700' : 'bg-canvas/70 text-brand-700 ring-1 ring-line hover:bg-brand-50'}`}
              >
                <DesenhoRecipiente tipo={item.tipo} className="size-10" />
                <span className="mt-1 block text-sm font-bold text-ink">{item.ml} ml</span>
                <span className="block text-[11px] leading-tight text-muted">{item.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" onClick={() => ajustar(-PASSO)} disabled={quantidade <= MIN} aria-label={`Diminuir ${PASSO} ml`} className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-canvas ring-1 ring-line ring-inset disabled:opacity-40">
            <Minus className="size-5" aria-hidden />
          </button>
          <p className="min-w-24 text-center font-display text-3xl text-brand-900" aria-live="polite">
            {quantidade}
            <span className="ml-1 font-sans text-base text-muted">ml</span>
          </p>
          <button type="button" onClick={() => ajustar(PASSO)} disabled={quantidade >= MAX} aria-label={`Aumentar ${PASSO} ml`} className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-canvas ring-1 ring-line ring-inset disabled:opacity-40">
            <Plus className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={retirar} disabled={total <= 0} className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-canvas font-semibold text-brand-800 ring-1 ring-line ring-inset disabled:cursor-default disabled:opacity-40">
            <Minus className="size-4" aria-hidden />
            Retirar
          </button>
          <button type="button" onClick={adicionar} className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-700 font-semibold text-white hover:bg-brand-800">
            <Plus className="size-4" aria-hidden />
            Adicionar
          </button>
        </div>
      </Panel>

      <Panel>
        <PanelTitle title="Hidratação diária" />
        <div className="flex h-36 items-end justify-between gap-2" role="list" aria-label="Água dos últimos 7 dias">
          {semana.map(({ dia, ml }) => {
            const altura = Math.max(4, Math.min(100, (ml / referencia) * 100))
            const hoje = dia === today
            const bateu = goal && ml >= goal.ml
            return (
              <div key={dia} role="listitem" className="flex h-full flex-1 flex-col items-center justify-end gap-1" aria-label={`${format(parseISO(dia), "EEEE, d 'de' MMMM", { locale: ptBR })}: ${liters(ml)}`}>
                <span className="text-[10px] font-semibold text-muted">{ml ? (ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : ''}</span>
                <div className="relative flex w-full max-w-9 flex-1 items-end overflow-hidden rounded-xl bg-brand-50">
                  <div className={`w-full rounded-xl transition-[height] duration-500 ${bateu ? 'bg-sky-500' : 'bg-sky-300'}`} style={{ height: `${ml ? altura : 0}%` }} />
                </div>
                <span className={`text-[11px] capitalize ${hoje ? 'font-bold text-brand-800' : 'text-muted'}`}>{hoje ? 'Hoje' : format(parseISO(dia), 'EEEEEE', { locale: ptBR })}</span>
              </div>
            )
          })}
        </div>
        {goal && <p className="mt-3 text-xs text-muted">Barra mais escura: dia em que a meta de {goal.label} foi alcançada.</p>}
      </Panel>

      <Panel>
        <PanelTitle title="Registros de hoje" />
        {todayLogs.length > 0 ? (
          <ul className="divide-y divide-line">
            {todayLogs.map((log) => {
              const ml = log.data.ml
              const saida = ml < 0
              return (
                <li key={log.id} className="flex items-center gap-3 py-2">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${saida ? 'bg-canvas text-muted' : 'bg-sky-50 text-sky-700'}`}>
                    {saida ? <Minus className="size-4" aria-hidden /> : <DesenhoRecipiente tipo={ml >= 500 ? 'garrafa' : ml >= 300 ? 'copo-grande' : ml >= 200 ? 'copo' : 'copo-pequeno'} className="size-6" />}
                  </span>
                  <span className="flex-1 text-sm">
                    <span className="font-semibold">{saida ? `Retirados ${Math.abs(ml)} ml` : `${ml} ml`}</span>
                    <span className="block text-xs text-muted">{formatTime(log.createdAt)}</span>
                  </span>
                  <button type="button" onClick={() => deletePatientLog(log.id)} aria-label={`Apagar registro de ${formatTime(log.createdAt)}`} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-brand-800">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted">Nenhum registro ainda hoje.</p>
        )}
      </Panel>

      <LembreteAguaPanel />

      <Panel className="bg-sage-soft text-sage-ink">
        <p className="flex items-center gap-2 font-bold">
          <Leaf className="size-4" aria-hidden />
          Um lembrete gentil
        </p>
        <p className="mt-1 text-sm">Não precisa beber tudo de uma vez. Distribuir a água ao longo do dia ajuda a encaixar esse cuidado na rotina.</p>
      </Panel>
    </div>
  )
}
