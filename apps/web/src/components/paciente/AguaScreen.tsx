import { formatTime } from '@nutri/nucleo/dates'
import { dayKey, logsOf, myWaterGoal, waterGoalFromPlan, waterOn } from '@nutri/nucleo/paciente'
import { waterGoalLiters } from '@nutri/nucleo/rules'
import type { PatientLog } from '@nutri/nucleo/types'
import { addDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Leaf, Minus, Plus, Target, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { inputClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { CopoDoDia, DesenhoRecipiente, type Recipiente } from './aguaDesenhos'
import { LembreteAguaPanel } from './LembreteAgua'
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
const NA_TELA = 5

const liters = (ml: number) => `${(ml / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`
const recipienteDe = (ml: number): Recipiente => (ml >= 500 ? 'garrafa' : ml >= 300 ? 'copo-grande' : ml >= 200 ? 'copo' : 'copo-pequeno')

/**
 * Hidratação do dia. Meta diária: a que a paciente definiu; senão, a recomendada
 * (a do plano da nutricionista ou, sem ela, a referência de 35 ml por kg do último peso).
 */
export function AguaScreen({ patient, profile, diet }: PatientScreenProps) {
  const { patientLogs, addPatientLog, deletePatientLog } = useAppData()
  const [quantidade, setQuantidade] = useState(200)
  const [todos, setTodos] = useState(false)
  const today = dayKey()
  const total = waterOn(patientLogs, patient.id, today)

  const doPlano = waterGoalFromPlan(diet)
  const peso = [...patient.measurements].filter((m) => m.values.peso).sort((a, b) => b.date.localeCompare(a.date))[0]?.values.peso
  const peloPeso = waterGoalLiters(peso)
  const recomendada = doPlano
    ? { ml: doPlano.ml, origem: `Definida pela ${profile.shortName} no seu plano: ${doPlano.label}.` }
    : peloPeso
      ? { ml: Math.round(peloPeso * 1000), origem: `Referência geral de 35 ml por kg, pelo seu último peso (${peso} kg). A ${profile.shortName} pode ajustar no plano.` }
      : undefined
  const minha = myWaterGoal(patientLogs, patient.id)
  const meta = minha ?? recomendada?.ml

  const registros = logsOf(patientLogs, patient.id, 'agua')
    .filter((log) => log.date === today && log.data.meta === undefined)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  // Últimos 7 dias, de hoje para trás.
  const semana = Array.from({ length: 7 }, (_, i) => {
    const dia = format(addDays(parseISO(today), i - 6), 'yyyy-MM-dd')
    return { dia, ml: waterOn(patientLogs, patient.id, dia) }
  })
  const referencia = meta ?? Math.max(1000, ...semana.map((d) => d.ml))

  const ajustar = (delta: number) => setQuantidade((q) => Math.max(MIN, Math.min(MAX, q + delta)))
  const adicionar = () => addPatientLog(patient.id, 'agua', today, { ml: quantidade })
  function retirar() {
    if (total <= 0) return
    addPatientLog(patient.id, 'agua', today, { ml: -Math.min(quantidade, total) })
  }

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Seu dia, no seu ritmo</p>
        <h1 className="font-display text-3xl font-medium text-brand-900">Minha hidratação</h1>
      </div>

      <Panel>
        <div className="flex items-center gap-4">
          <CopoDoDia nivel={total / referencia} className="h-36 w-32 shrink-0 text-brand-700" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-[0.12em] text-muted uppercase">Hoje</p>
            <p className="font-display text-4xl leading-tight text-brand-900">{liters(total)}</p>
            {meta ? (
              <>
                <p className="text-sm text-muted">de {liters(meta)} {minha ? '(minha meta)' : '(recomendada)'}</p>
                <p className="mt-2 text-sm font-semibold text-brand-900">{total >= meta ? 'Meta do dia alcançada.' : `Faltam ${liters(meta - total)}`}</p>
              </>
            ) : (
              <p className="text-sm text-muted">Defina a sua meta diária logo abaixo.</p>
            )}
          </div>
        </div>
        {doPlano?.tip && <p className="mt-4 rounded-2xl bg-brand-50 px-3 py-2 text-sm text-brand-900">{doPlano.tip}</p>}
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

      <MetaPanel
        recomendada={recomendada}
        minha={minha}
        salvar={(valor) => {
          addPatientLog(patient.id, 'agua', today, { ml: 0, meta: valor })
          toast.success(valor ? `Sua meta agora é ${liters(valor)} por dia.` : 'Voltou para a meta recomendada.')
        }}
      />

      <Panel>
        <PanelTitle title="Hidratação diária" />
        <div className="flex h-36 items-end justify-between gap-2" role="list" aria-label="Água dos últimos 7 dias">
          {semana.map(({ dia, ml }) => {
            const altura = Math.max(4, Math.min(100, (ml / referencia) * 100))
            const hoje = dia === today
            const bateu = meta && ml >= meta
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
        {meta && <p className="mt-3 text-xs text-muted">Barra mais escura: dia em que a meta de {liters(meta)} foi alcançada.</p>}
      </Panel>

      <Panel>
        <PanelTitle title="Registros de hoje" />
        {registros.length > 0 ? (
          <>
            <ListaDeRegistros registros={registros.slice(0, NA_TELA)} apagar={deletePatientLog} />
            {registros.length > NA_TELA && (
              <button type="button" onClick={() => setTodos(true)} className="mt-2 h-10 w-full cursor-pointer rounded-xl bg-canvas text-sm font-semibold text-brand-800 ring-1 ring-line ring-inset">
                Ver todos ({registros.length})
              </button>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">Nenhum registro ainda hoje.</p>
        )}
      </Panel>

      <Modal open={todos} onClose={() => setTodos(false)} title="Registros de hoje">
        <div className="-mx-2 max-h-[60dvh] overflow-y-auto overscroll-contain px-2">
          <ListaDeRegistros registros={registros} apagar={deletePatientLog} />
        </div>
        <button type="button" onClick={() => setTodos(false)} className="mt-4 h-11 w-full cursor-pointer rounded-xl bg-brand-700 font-semibold text-white">
          Fechar
        </button>
      </Modal>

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

function ListaDeRegistros({ registros, apagar }: { registros: PatientLog<'agua'>[]; apagar: (id: string) => void }) {
  return (
    <ul className="divide-y divide-line">
      {registros.map((log) => {
        const ml = log.data.ml
        const saida = ml < 0
        return (
          <li key={log.id} className="flex items-center gap-3 py-2">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${saida ? 'bg-canvas text-muted' : 'bg-sky-50 text-sky-700'}`}>
              {saida ? <Minus className="size-4" aria-hidden /> : <DesenhoRecipiente tipo={recipienteDe(ml)} className="size-6" />}
            </span>
            <span className="flex-1 text-sm">
              <span className="font-semibold">{saida ? `Retirados ${Math.abs(ml)} ml` : `${ml} ml`}</span>
              <span className="block text-xs text-muted">{formatTime(log.createdAt)}</span>
            </span>
            <button type="button" onClick={() => apagar(log.id)} aria-label={`Apagar registro de ${formatTime(log.createdAt)}`} className="flex size-9 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-brand-800">
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Hidratação recomendada (do plano ou pelo peso) e a meta que a paciente escolhe para o dia a dia. */
function MetaPanel({ recomendada, minha, salvar }: { recomendada?: { ml: number; origem: string }; minha?: number; salvar: (ml: number) => void }) {
  const [valor, setValor] = useState(minha ? String(minha / 1000).replace('.', ',') : '')
  const ml = Math.round(Number(valor.replace(',', '.')) * 1000)
  const valido = ml >= 500 && ml <= 6000

  return (
    <Panel>
      <PanelTitle icon={Target} title="Minha meta diária" />
      <div className="rounded-2xl bg-canvas/70 p-3">
        <p className="text-xs font-bold tracking-[0.12em] text-muted uppercase">Hidratação recomendada</p>
        {recomendada ? (
          <>
            <p className="font-display text-2xl text-brand-900">{(recomendada.ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L por dia</p>
            <p className="text-xs text-muted">{recomendada.origem}</p>
          </>
        ) : (
          <p className="text-sm text-muted">Ainda sem recomendação: a nutricionista define no seu plano.</p>
        )}
      </div>

      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (valido) salvar(ml)
        }}
      >
        <label className="mb-1.5 block text-sm font-semibold" htmlFor="minha-meta">
          Minha meta (litros por dia)
        </label>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <input id="minha-meta" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder={recomendada ? (recomendada.ml / 1000).toLocaleString('pt-BR') : 'Ex.: 2,5'} className={`${inputClass} pr-8`} />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">L</span>
          </div>
          <button type="submit" disabled={!valido || ml === minha} className="h-11 shrink-0 cursor-pointer rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white disabled:opacity-40">
            Salvar
          </button>
        </div>
        {valor && !valido && <p className="mt-1 text-xs text-danger">Escolha entre 0,5 e 6 litros.</p>}
        {minha && (
          <button
            type="button"
            onClick={() => {
              setValor('')
              salvar(0)
            }}
            className="mt-2 cursor-pointer text-sm font-semibold text-brand-700"
          >
            Usar a recomendada
          </button>
        )}
      </form>
    </Panel>
  )
}
