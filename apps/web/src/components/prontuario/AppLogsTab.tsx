import { formatDate, formatShortDate } from '@nutri/nucleo/dates'
import { dayKey, gestationalAge, latestOf, logsOf, waterGoalFromPlan, waterOn } from '@nutri/nucleo/paciente'
import type { Patient } from '@nutri/nucleo/types'
import { subDays } from 'date-fns'
import { Droplets, Flower2, Salad, Sprout } from 'lucide-react'
import { useAppData } from '../../data/store'
import { SectionCard } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

const DAYS = 7

/** O que a paciente registra pelo app: água, refeições feitas, ciclo, gestação e intestino. Só leitura. */
export function AppLogsTab({ patient }: { patient: Patient }) {
  const { patientLogs, plans } = useAppData()
  const diet = plans.find((plan) => plan.patientId === patient.id && plan.status === 'ativo')
  const goal = waterGoalFromPlan(diet)
  const days = Array.from({ length: DAYS }, (_, i) => subDays(new Date(), DAYS - 1 - i))
  const water = days.map((day) => ({ day, ml: waterOn(patientLogs, patient.id, dayKey(day)) }))
  const maxWater = Math.max(goal?.ml ?? 0, ...water.map((w) => w.ml), 1)
  const meals = diet?.sections.filter((s) => s.kind === 'refeicao').length ?? 0
  const done = logsOf(patientLogs, patient.id, 'refeicao')
  const pregnancy = latestOf(patientLogs, patient.id, 'gestacao')
  const age = pregnancy?.data.pregnant && pregnancy.data.lastPeriod ? gestationalAge(pregnancy.data.lastPeriod) : undefined
  const cycle = logsOf(patientLogs, patient.id, 'ciclo').slice(0, 6)
  const gut = logsOf(patientLogs, patient.id, 'intestino').slice(0, 6)
  const anything = patientLogs.some((log) => log.patientId === patient.id)

  if (!anything) {
    return (
      <SectionCard title="Registros do app">
        <EmptyState title="Nenhum registro ainda">Quando a paciente registrar água, refeições, ciclo ou intestino na área dela, aparece aqui.</EmptyState>
      </SectionCard>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SectionCard title="Água nos últimos 7 dias" icon={Droplets}>
        <div className="px-5 pb-4 md:px-6">
          <div className="flex h-36 items-end gap-2" role="img" aria-label="Água por dia">
            {water.map(({ day, ml }) => (
              <div key={day.toISOString()} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[11px] font-semibold text-muted">{ml ? (ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : ''}</span>
                <div className={`w-full rounded-t-lg ${goal && ml >= goal.ml ? 'bg-good' : 'bg-brand-300'}`} style={{ height: `${Math.max(2, (ml / maxWater) * 100)}px` }} />
                <span className="text-[11px] text-muted">{formatDate(day, 'EEEEEE')}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{goal ? `Meta do plano: ${goal.label}. Verde = meta alcançada.` : 'O plano em uso não tem meta de água com número e unidade (ex.: "2,5 litros por dia").'}</p>
        </div>
      </SectionCard>

      <SectionCard title="Refeições marcadas como feitas" icon={Salad}>
        <ul className="divide-y divide-line px-5 pb-3 text-sm md:px-6">
          {days
            .slice()
            .reverse()
            .map((day) => {
              const list = done.filter((log) => log.date === dayKey(day))
              return (
                <li key={day.toISOString()} className="flex items-center justify-between gap-3 py-2">
                  <span className="first-letter:uppercase">{formatDate(day, "EEE, dd/MM")}</span>
                  <span className="text-muted">{meals ? `${list.length} de ${meals}` : list.length || '—'}</span>
                </li>
              )
            })}
        </ul>
      </SectionCard>

      <SectionCard title={pregnancy?.data.pregnant ? 'Gestação' : 'Ciclo e sintomas'} icon={Flower2}>
        <div className="px-5 pb-3 text-sm md:px-6">
          {pregnancy?.data.pregnant && (
            <p className="mb-2 rounded-xl bg-brand-50 px-3 py-2">
              Marcou que está grávida{age ? ` · ${age.weeks} semanas e ${age.days} dias pela DUM (${formatShortDate(pregnancy.data.lastPeriod!)}) · DPP ${formatShortDate(age.dueDate)}` : ' · sem DUM informada'}. Estimativa da paciente, a confirmar.
            </p>
          )}
          {cycle.length > 0 ? (
            <ul className="divide-y divide-line">
              {cycle.map((log) => (
                <li key={log.id} className="py-2">
                  <span className="font-semibold">{formatShortDate(log.date)}</span>
                  {log.data.menstruating && <span className="ml-2 text-xs text-brand-700">menstruada</span>}
                  <p className="text-muted">{[log.data.symptoms.join(', '), log.data.note].filter(Boolean).join(' · ') || 'Sem sintomas'}</p>
                </li>
              ))}
            </ul>
          ) : (
            !pregnancy?.data.pregnant && <p className="text-muted">Nenhum registro de ciclo.</p>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Intestino (check-ins)" icon={Sprout}>
        <div className="px-5 pb-3 text-sm md:px-6">
          {gut.length > 0 ? (
            <ul className="divide-y divide-line">
              {gut.map((log) => (
                <li key={log.id} className="py-2">
                  <span className="font-semibold">{formatShortDate(log.date)}</span>
                  {log.data.bristol && <span className="ml-2">Bristol {log.data.bristol}</span>}
                  <p className="text-muted">{[log.data.symptoms.join(', '), log.data.note].filter(Boolean).join(' · ') || '—'}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Nenhum check-in.</p>
          )}
        </div>
      </SectionCard>
    </div>
  )
}
