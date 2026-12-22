import { feriadosNacionais } from '@nutri/nucleo/feriados'
import { dayKey, freeSlots } from '@nutri/nucleo/paciente'
import type { AgendaSettings } from '@nutri/nucleo/types'
import { ArrowLeft, Save, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { Field, inputClass } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

const weekDays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

/** Feriados nacionais entre hoje e o último dia aberto para pedidos. */
function feriadosNoPeriodo(diasAFrente: number) {
  const hoje = new Date()
  const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + diasAFrente)
  const de = dayKey(hoje)
  const ate = dayKey(fim)
  const anos = [...new Set([hoje.getFullYear(), fim.getFullYear()])]
  return anos.flatMap((ano) => Object.entries(feriadosNacionais(ano))).filter(([dia]) => dia >= de && dia <= ate).sort(([a], [b]) => a.localeCompare(b))
}

/** Horários em que as pacientes podem pedir consulta pelo app. A Carolyne aceita ou recusa cada pedido. */
export function AgendaSettingsPage() {
  const { settings, updateAgenda } = useAppData()
  const [agenda, setAgenda] = useState<AgendaSettings>(settings.agenda)
  const [blockDay, setBlockDay] = useState('')
  const set = <K extends keyof AgendaSettings>(key: K, value: AgendaSettings[K]) => setAgenda((a) => ({ ...a, [key]: value }))
  const changed = JSON.stringify(agenda) !== JSON.stringify(settings.agenda)
  const valid = agenda.start < agenda.end && agenda.days.length > 0 && agenda.modes.length > 0 && agenda.durationMin >= 15
  const preview = freeSlots(agenda, []).slice(0, 6)
  const proximosFeriados = feriadosNoPeriodo(agenda.daysAhead)

  return (
    <>
      <Link to="/calendario" className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-brand-900">
        <ArrowLeft className="size-4" aria-hidden />
        Calendário
      </Link>
      <PageHeader
        title="Horários de atendimento"
        subtitle="Quando as pacientes podem pedir consulta pelo app. Cada pedido chega para você aceitar ou recusar."
        actions={
          <Button disabled={!changed || !valid} onClick={() => updateAgenda(agenda)}>
            <Save className="size-4" aria-hidden />
            Salvar
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <SectionCard title="Dias e horários">
          <div className="grid gap-4 px-5 pb-4 md:px-6">
            <div>
              <p className="mb-2 text-sm font-semibold">Dias de atendimento</p>
              <div className="flex flex-wrap gap-2">
                {weekDays.map((label, day) => {
                  const on = agenda.days.includes(day)
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set('days', on ? agenda.days.filter((d) => d !== day) : [...agenda.days, day].sort())}
                      className={`h-9 cursor-pointer rounded-full px-3.5 text-sm font-semibold ring-1 ring-inset ${on ? 'bg-fill text-white ring-fill' : 'ring-line hover:bg-brand-50'}`}
                    >
                      {label.slice(0, 3)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Começa">
                <input type="time" value={agenda.start} onChange={(e) => set('start', e.target.value)} className={inputClass} />
              </Field>
              <Field label="Termina">
                <input type="time" value={agenda.end} onChange={(e) => set('end', e.target.value)} className={inputClass} />
              </Field>
              <Field label="Duração (min)">
                <input type="number" min={15} step={5} value={agenda.durationMin} onChange={(e) => set('durationMin', Number(e.target.value))} className={inputClass} />
              </Field>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Modalidades</p>
              <div className="flex gap-4 text-sm">
                {(['presencial', 'online'] as const).map((mode) => (
                  <label key={mode} className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={agenda.modes.includes(mode)} onChange={(e) => set('modes', e.target.checked ? [...agenda.modes, mode] : agenda.modes.filter((m) => m !== mode))} className="size-4.5 accent-fill" />
                    {mode === 'online' ? 'Online' : 'Presencial'}
                  </label>
                ))}
              </div>
            </div>
            {!valid && <p className="text-sm font-semibold text-danger">Confira: o início antes do fim, pelo menos um dia e uma modalidade, e duração de 15 minutos ou mais.</p>}
          </div>
        </SectionCard>

        <SectionCard title="Regras dos pedidos">
          <div className="grid gap-4 px-5 pb-4 md:px-6">
            <div className="grid grid-cols-3 gap-3">
              <Field label="Antecedência mínima (h)">
                <input type="number" min={0} value={agenda.noticeHours} onChange={(e) => set('noticeHours', Number(e.target.value))} className={inputClass} />
              </Field>
              <Field label="Cancelar até (h antes)">
                <input type="number" min={0} value={agenda.cancelHours} onChange={(e) => set('cancelHours', Number(e.target.value))} className={inputClass} />
              </Field>
              <Field label="Abrir até (dias)">
                <input type="number" min={1} max={90} value={agenda.daysAhead} onChange={(e) => set('daysAhead', Number(e.target.value))} className={inputClass} />
              </Field>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-canvas/60 p-3 text-sm">
              <input type="checkbox" checked={!agenda.openOnHolidays} onChange={(e) => set('openOnHolidays', !e.target.checked)} className="mt-0.5 size-4.5 shrink-0 accent-fill" />
              <span>
                <span className="block font-semibold">Fechar nos feriados nacionais</span>
                <span className="block text-muted">
                  {proximosFeriados.length ? `Próximos: ${proximosFeriados.map(([dia, nome]) => `${nome} (${dia.split('-').reverse().slice(0, 2).join('/')})`).join(', ')}.` : 'Nenhum feriado nacional no período aberto.'} Feriados da cidade e do estado: feche o dia abaixo.
                </span>
              </span>
            </label>
            <div>
              <p className="mb-2 text-sm font-semibold">Outros dias fechados (férias, congressos, feriados locais)</p>
              <div className="flex gap-2">
                <input type="date" value={blockDay} onChange={(e) => setBlockDay(e.target.value)} aria-label="Dia fechado" className={`${inputClass} flex-1`} />
                <Button variant="secondary" disabled={!blockDay || agenda.blocked.includes(blockDay)} onClick={() => (set('blocked', [...agenda.blocked, blockDay].sort()), setBlockDay(''))}>
                  Fechar dia
                </Button>
              </div>
              {agenda.blocked.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {agenda.blocked.map((day) => (
                    <li key={day} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pr-1 pl-3 text-sm">
                      {day.split('-').reverse().join('/')}
                      <button type="button" aria-label={`Reabrir ${day}`} onClick={() => set('blocked', agenda.blocked.filter((d) => d !== day))} className="cursor-pointer rounded-full p-1 hover:bg-brand-100">
                        <X className="size-3.5" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold">Primeiros horários que a paciente vê</p>
              <p className="text-sm text-muted">
                {preview.length ? preview.map((d) => d.toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })).join(' · ') : 'Nenhum horário com essas regras.'}
              </p>
              <p className="mt-1 text-xs text-muted">Horários já ocupados na agenda não aparecem para ela.</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </>
  )
}
