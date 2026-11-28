import { toDateInput } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { bristolTypes, intestinoSections, urineTypes } from '@nutri/nucleo/metodologia/intestino'
import { bristolInfo, integratedReading, urineInfo, waterGoalLiters } from '@nutri/nucleo/rules'
import { formatNumber } from '@nutri/nucleo/text'
import type { BowelRecord, Patient } from '@nutri/nucleo/types'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Field, inputClass } from '../ui/Field'
import { RecordForm } from './RecordForm'
import { severityTone } from './severity'

const scale = [1, 2, 3, 4, 5, 6, 7]

export function BowelTab({ patient }: { patient: Patient }) {
  const { updatePatient } = useAppData()
  const confirm = useConfirm()
  const records = [...patient.bowel].sort((a, b) => b.date.localeCompare(a.date))

  const change = (id: string, patch: Partial<BowelRecord>) =>
    updatePatient(patient.id, (p) => ({ ...p, bowel: p.bowel.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title="Escala de Bristol">
          <ul className="grid grid-cols-4 gap-2 px-5 pb-2 sm:grid-cols-7 md:px-6">
            {bristolTypes.map(({ type, image }) => (
              <li key={type} className="text-center text-xs font-bold">
                <img src={image} alt="" className="mx-auto size-12 object-contain" />
                Tipo {type}
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Escala de cor da urina">
          <ul className="grid grid-cols-4 gap-2 px-5 pb-2 sm:grid-cols-7 md:px-6">
            {urineTypes.map(({ type, color }) => (
              <li key={type} className="text-center text-xs font-bold">
                <span className="mb-1 block h-12 rounded-lg ring-1 ring-black/10 ring-inset" style={{ backgroundColor: color }} />
                Tipo {type}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Registros"
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              updatePatient(patient.id, (p) => ({ ...p, bowel: [...p.bowel, { id: newId('i'), date: toDateInput(new Date()) }] }))
            }
          >
            <Plus className="size-3.5" aria-hidden />
            Novo registro
          </Button>
        }
      >
        {records.length > 0 ? (
          <ul className="grid gap-3 px-3 md:px-4">
            {records.map((record) => {
              const bristol = record.bristol ? bristolInfo[record.bristol] : undefined
              const urine = record.urine ? urineInfo[record.urine] : undefined
              const water = waterGoalLiters(record.weightKg)
              const reading = integratedReading(record.bristol, record.urine)
              return (
                <li key={record.id} className="rounded-2xl bg-canvas/70 p-3.5">
                  <div className="grid gap-3 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto] sm:items-end">
                    <Field label="Data">
                      <input type="date" value={record.date} onChange={(e) => change(record.id, { date: e.target.value })} className={`${inputClass} bg-surface`} />
                    </Field>
                    <Field label="Tipo Bristol">
                      <select value={record.bristol ?? ''} onChange={(e) => change(record.id, { bristol: Number(e.target.value) || undefined })} className={`${inputClass} bg-surface`}>
                        <option value="">-</option>
                        {scale.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Cor da urina">
                      <select value={record.urine ?? ''} onChange={(e) => change(record.id, { urine: Number(e.target.value) || undefined })} className={`${inputClass} bg-surface`}>
                        <option value="">-</option>
                        {scale.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Peso (kg)">
                      <input
                        type="number"
                        step="0.1"
                        value={record.weightKg ?? ''}
                        onChange={(e) => change(record.id, { weightKg: e.target.value ? Number(e.target.value) : undefined })}
                        className={`${inputClass} bg-surface`}
                      />
                    </Field>
                    <Button
                      variant="ghost"
                      aria-label="Excluir registro"
                      title="Excluir registro"
                      onClick={async () => {
                        if (await confirm({ title: 'Excluir este registro?', confirmLabel: 'Excluir', danger: true })) {
                          updatePatient(patient.id, (p) => ({ ...p, bowel: p.bowel.filter((r) => r.id !== record.id) }))
                          toast.success('Registro excluído')
                        }
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>

                  <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                    {[
                      { title: 'Intestino', info: bristol },
                      { title: 'Hidratação', info: urine },
                    ].map(({ title, info }) =>
                      info ? (
                        <div key={title}>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold">{title}</p>
                            <Badge tone={severityTone[info.severity]}>{info.result}</Badge>
                          </div>
                          <p className="mt-1">{info.description}</p>
                          <p className="text-muted">
                            <span className="font-semibold">Causas: </span>
                            {info.causes}
                          </p>
                          <p className="text-muted">
                            <span className="font-semibold">Conduta: </span>
                            {info.conduct}
                          </p>
                        </div>
                      ) : null,
                    )}
                  </div>

                  {(water || reading) && (
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-2 text-sm">
                      {water && (
                        <p>
                          <span className="font-semibold">Água desejada: </span>
                          {formatNumber(water, 2)} L
                        </p>
                      )}
                      {reading && (
                        <p>
                          <span className="font-semibold">Interpretação integrada: </span>
                          {reading}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState title="Nenhum registro ainda" />
        )}
      </SectionCard>

      <RecordForm patient={patient} sections={intestinoSections} />
    </div>
  )
}
