import { formatTime } from '@nutri/nucleo/dates'
import { dayKey, logsOf, waterGoalFromPlan, waterOn } from '@nutri/nucleo/paciente'
import { Droplets, Plus, Undo2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { inputClass } from '../ui/Field'
import { Panel, PanelTitle, Progress, type PatientScreenProps } from './shared'

const quick = [
  { ml: 150, emoji: '🥛', label: 'Copo pequeno' },
  { ml: 200, emoji: '🥤', label: '1 copo' },
  { ml: 300, emoji: '🚰', label: 'Copo grande' },
  { ml: 500, emoji: '🧴', label: 'Garrafinha' },
]

const liters = (ml: number) => `${(ml / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} L`

/** Hidratação do dia. A meta é a que a nutricionista escreveu no plano; sem ela, não há meta inventada. */
export function AguaScreen({ patient, profile, diet }: PatientScreenProps) {
  const { patientLogs, addPatientLog, deletePatientLog } = useAppData()
  const [custom, setCustom] = useState('')
  const today = dayKey()
  const total = waterOn(patientLogs, patient.id, today)
  const goal = waterGoalFromPlan(diet)
  const todayLogs = logsOf(patientLogs, patient.id, 'agua').filter((log) => log.date === today)

  function add(ml: number) {
    addPatientLog(patient.id, 'agua', today, { ml })
    toast.success(`${ml} ml registrados`)
  }

  function addCustom(event: FormEvent) {
    event.preventDefault()
    const ml = Math.round(Number(custom.replace(',', '.')))
    if (!ml || ml < 10 || ml > 3000) return void toast.error('Digite uma quantidade entre 10 e 3000 ml.')
    add(ml)
    setCustom('')
  }

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Seu dia, no seu ritmo</p>
        <h1 className="font-display text-3xl font-medium text-brand-900">Minha hidratação</h1>
      </div>

      <Panel className="text-center">
        <Droplets className="mx-auto size-9 text-brand-700" aria-hidden />
        <p className="mt-2 font-display text-4xl text-brand-900">{liters(total)}</p>
        {goal ? (
          <>
            <p className="text-sm text-muted">de uma meta de {goal.label}</p>
            <div className="mt-4">
              <Progress value={(total / goal.ml) * 100} label="Água de hoje em relação à meta" />
            </div>
            <p className="mt-2 text-sm font-semibold">
              {total >= goal.ml ? 'Meta do dia alcançada! 💧' : `Faltam ${liters(goal.ml - total)} para a meta`}
            </p>
            {goal.tip && <p className="mt-3 rounded-2xl bg-brand-50 px-3 py-2 text-sm text-brand-900">{goal.tip}</p>}
            <p className="mt-2 text-xs text-muted">Sua meta foi definida pela {profile.shortName} no plano e pode ser ajustada no acompanhamento.</p>
          </>
        ) : (
          <p className="mt-1 text-sm text-muted">registrados hoje. A {profile.shortName} ainda não definiu uma meta de água no seu plano.</p>
        )}
      </Panel>

      <Panel>
        <PanelTitle title="Registrar água" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {quick.map((item) => (
            <button key={item.ml} type="button" onClick={() => add(item.ml)} className="cursor-pointer rounded-2xl bg-canvas/70 p-3 text-center ring-1 ring-line ring-inset hover:bg-brand-50">
              <span className="text-2xl" aria-hidden>{item.emoji}</span>
              <span className="block font-bold">{item.ml} ml</span>
              <span className="block text-xs text-muted">{item.label}</span>
            </button>
          ))}
        </div>
        <form onSubmit={addCustom} className="mt-3 flex gap-2">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} inputMode="numeric" placeholder="Outra quantidade (ml)" aria-label="Outra quantidade em ml" className={`${inputClass} flex-1`} />
          <Button type="submit" variant="secondary">
            <Plus className="size-4" aria-hidden />
            Registrar
          </Button>
        </form>
      </Panel>

      <Panel>
        <PanelTitle
          title="Registros de hoje"
          action={
            todayLogs[0] && (
              <button type="button" onClick={() => deletePatientLog(todayLogs[0].id)} className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-brand-700">
                <Undo2 className="size-4" aria-hidden />
                Desfazer último
              </button>
            )
          }
        />
        {todayLogs.length > 0 ? (
          <ul className="divide-y divide-line">
            {todayLogs.map((log) => (
              <li key={log.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-semibold">💧 {log.data.ml} ml</span>
                <span className="text-muted">{formatTime(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">Nenhum registro ainda hoje.</p>
        )}
      </Panel>

      <Panel className="bg-sage-soft text-sage-ink">
        <p className="font-bold">🌿 Um lembrete gentil</p>
        <p className="mt-1 text-sm">Não precisa beber tudo de uma vez. Distribuir a água ao longo do dia ajuda a encaixar esse cuidado na rotina.</p>
      </Panel>
    </div>
  )
}
