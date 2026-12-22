import { formatShortDate, toDateInput } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { antropoSections } from '@nutri/nucleo/metodologia/antropometria'
import { bodyIndexes, parseNumber } from '@nutri/nucleo/rules'
import { formatNumber } from '@nutri/nucleo/text'
import type { Patient } from '@nutri/nucleo/types'
import { Baby, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Field, textareaClass } from '../ui/Field'
import { BioimpedanceResult } from './BioimpedanceResult'
import { useMomento } from './Gestacao'

const cellClass = 'h-9 w-20 rounded-lg border border-line bg-surface px-2 text-right text-sm tabular-nums'
const stickyCell = 'sticky left-0 z-10 bg-surface px-4 py-1.5 text-left sm:px-5 md:px-6 lg:whitespace-nowrap'

export function AnthropometryTab({ patient }: { patient: Patient }) {
  const { updatePatient, setRecordField } = useAppData()
  const gestante = useMomento(patient)?.tipo === 'gestante'
  const confirm = useConfirm()
  const [selectedId, setSelectedId] = useState<string>()
  const evaluations = [...patient.measurements].sort((a, b) => a.date.localeCompare(b.date))
  const indexes = new Map(evaluations.map((m) => [m.id, bodyIndexes(m, patient.heightCm)]))

  function setValue(id: string, key: string, raw: string) {
    const value = parseNumber(raw)
    updatePatient(patient.id, (p) => ({
      ...p,
      measurements: p.measurements.map((m) => (m.id === id ? { ...m, values: { ...m.values, [key]: value } } : m)),
    }))
  }

  const computed: { label: string; key: 'imc' | 'rcq' | 'rce'; decimals: number }[] = [
    { label: 'IMC', key: 'imc', decimals: 1 },
    { label: 'RCQ', key: 'rcq', decimals: 2 },
    { label: 'Relação cintura/altura', key: 'rce', decimals: 2 },
  ]

  const selected = evaluations.find((m) => m.id === selectedId) ?? evaluations.at(-1)

  return (
    // minmax(0,1fr): a tabela rola por dentro em vez de alargar a página no celular.
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      {gestante && (
        <p className="flex gap-3 rounded-3xl bg-warn-soft p-4 text-sm text-warn md:px-6">
          <Baby className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-bold">Paciente gestante. </span>
            A bioimpedância não é indicada na gestação e o IMC comum não se aplica. Acompanhe pelo peso, pelas circunferências e pelo ganho de peso na aba Mulher.
          </span>
        </p>
      )}
      {selected && (
        <SectionCard
          title="Resultado da bioimpedância"
          action={
            evaluations.length > 1 && (
              <select
                aria-label="Avaliação exibida"
                value={selected.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="h-9 rounded-lg border border-line bg-surface px-2 text-xs font-semibold"
              >
                {[...evaluations].reverse().map((m) => (
                  <option key={m.id} value={m.id}>
                    {formatShortDate(m.date)}
                  </option>
                ))}
              </select>
            )
          }
        >
          <div className="px-5 pb-3 md:px-6">
            <BioimpedanceResult
              patient={patient}
              measurement={selected}
              onEdit={() => document.getElementById('avaliacoes')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />
          </div>
        </SectionCard>
      )}

      <div id="avaliacoes" className="scroll-mt-4">
      <SectionCard
        title="Avaliações"
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              updatePatient(patient.id, (p) => {
                const last = [...p.measurements].sort((a, b) => a.date.localeCompare(b.date)).at(-1)
                return {
                  ...p,
                  // A altura se repete para não precisar digitar de novo.
                  measurements: [...p.measurements, { id: newId('m'), date: toDateInput(new Date()), values: { altura: last?.values.altura ?? (p.heightCm ? p.heightCm / 100 : undefined) } }],
                }
              })
            }
          >
            <Plus className="size-3.5" aria-hidden />
            Nova avaliação
          </Button>
        }
      >
        {evaluations.length > 0 ? (
          <div className="overflow-x-auto pb-2">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th scope="col" className={`${stickyCell} text-xs font-semibold text-muted`}>
                    Data da avaliação
                  </th>
                  {evaluations.map((m) => (
                    <th key={m.id} scope="col" className="px-1.5 py-1.5 align-top font-normal">
                      <input
                        type="date"
                        aria-label="Data da avaliação"
                        value={m.date}
                        onChange={(e) =>
                          updatePatient(patient.id, (p) => ({ ...p, measurements: p.measurements.map((x) => (x.id === m.id ? { ...x, date: e.target.value } : x)) }))
                        }
                        className="h-9 w-32 rounded-lg border border-line bg-surface px-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (await confirm({ title: 'Excluir esta avaliação?', message: 'As medidas desta data saem da ficha e dos gráficos.', confirmLabel: 'Excluir', danger: true })) {
                            updatePatient(patient.id, (p) => ({ ...p, measurements: p.measurements.filter((x) => x.id !== m.id) }))
                            toast.success('Avaliação excluída')
                          }
                        }}
                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs text-muted hover:text-danger"
                      >
                        <Trash2 className="size-3" aria-hidden />
                        Excluir
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              {antropoSections.map((section) => (
                <tbody key={section.title}>
                  <tr>
                    <th scope="colgroup" colSpan={evaluations.length + 1} className="sticky left-0 bg-surface px-5 pt-4 pb-1 text-left text-xs font-bold tracking-wide text-muted uppercase md:px-6">
                      {section.title}
                    </th>
                  </tr>
                  {section.fields.map((field) => (
                    <tr key={field.key} className="border-t border-line">
                      <th scope="row" className={`${stickyCell} font-normal`}>
                        {field.label}
                      </th>
                      {evaluations.map((m) => (
                        <td key={m.id} className="px-1.5 py-1 text-center">
                          <input
                            inputMode="decimal"
                            aria-label={field.label}
                            // A chave reinicia o campo quando o valor salvo muda fora da digitação.
                            key={`${m.id}-${field.key}-${m.values[field.key] ?? ''}`}
                            defaultValue={m.values[field.key] !== undefined ? String(m.values[field.key]).replace('.', ',') : ''}
                            onBlur={(e) => setValue(m.id, field.key, e.target.value)}
                            className={cellClass}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
              <tbody>
                <tr>
                  <th scope="colgroup" colSpan={evaluations.length + 1} className="sticky left-0 bg-surface px-5 pt-4 pb-1 text-left text-xs font-bold tracking-wide text-muted uppercase md:px-6">
                    Índices calculados
                  </th>
                </tr>
                {computed.map(({ label, key, decimals }) => (
                  <tr key={key} className="border-t border-line">
                    <th scope="row" className={`${stickyCell} font-normal`}>
                      {label}
                    </th>
                    {evaluations.map((m) => {
                      const value = indexes.get(m.id)?.[key]
                      return (
                        <td key={m.id} className="px-1.5 py-2 text-center font-semibold tabular-nums">
                          {value !== undefined ? formatNumber(value, decimals) : '—'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Nenhuma avaliação ainda" />
        )}
      </SectionCard>
      </div>

      <SectionCard title="Observações da avaliação">
        <div className="px-5 pb-3 md:px-6">
          <Field label="Observações">
            <textarea
              value={patient.record['antropometria.observacoes'] ?? ''}
              onChange={(e) => setRecordField(patient.id, 'antropometria.observacoes', e.target.value)}
              className={`${textareaClass} [field-sizing:content]`}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  )
}
