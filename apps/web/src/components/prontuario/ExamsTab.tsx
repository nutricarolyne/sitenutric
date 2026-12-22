import { toDateInput } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { examGroups } from '@nutri/nucleo/metodologia/exames'
import { examStatus } from '@nutri/nucleo/rules'
import type { Patient } from '@nutri/nucleo/types'
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'

const statusStyle = {
  ok: { icon: Check, className: 'text-good' },
  alto: { icon: ArrowUp, className: 'text-danger' },
  baixo: { icon: ArrowDown, className: 'text-danger' },
}

export function ExamsTab({ patient }: { patient: Patient }) {
  const { updatePatient } = useAppData()
  const confirm = useConfirm()
  const [onlyAltered, setOnlyAltered] = useState(false)
  const evaluations = [...patient.exams].sort((a, b) => a.date.localeCompare(b.date))

  function setValue(evaluationId: string, examId: string, value: string) {
    updatePatient(patient.id, (p) => ({
      ...p,
      exams: p.exams.map((e) => (e.id === evaluationId ? { ...e, values: { ...e.values, [examId]: value } } : e)),
    }))
  }

  const isAltered = (examId: string, reference: string) =>
    evaluations.some((evaluation) => {
      const status = examStatus(reference, evaluation.values[examId])
      return status && status.mark !== 'ok'
    })

  return (
    <SectionCard
      title="Exames bioquímicos"
      action={
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted">
            <input type="checkbox" checked={onlyAltered} onChange={(e) => setOnlyAltered(e.target.checked)} className="size-4" />
            Só alterados
          </label>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => updatePatient(patient.id, (p) => ({ ...p, exams: [...p.exams, { id: newId('e'), date: toDateInput(new Date()), values: {} }] }))}
          >
            <Plus className="size-3.5" aria-hidden />
            Nova avaliação
          </Button>
        </div>
      }
    >
      {evaluations.length > 0 ? (
        <div className="overflow-x-auto pb-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th scope="col" className="sticky left-0 z-10 bg-surface px-4 py-1.5 text-left font-semibold sm:px-5 md:px-6">Exame</th>
                {/* No celular a referência vai embaixo do nome, para as colunas de valores caberem na tela. */}
                <th scope="col" className="hidden px-2 py-1.5 text-left font-semibold whitespace-nowrap lg:table-cell">Referência</th>
                {evaluations.map((evaluation) => (
                  <th key={evaluation.id} scope="col" className="px-1.5 py-1.5 align-top font-normal">
                    <input
                      type="date"
                      aria-label="Data da avaliação"
                      value={evaluation.date}
                      onChange={(e) =>
                        updatePatient(patient.id, (p) => ({ ...p, exams: p.exams.map((x) => (x.id === evaluation.id ? { ...x, date: e.target.value } : x)) }))
                      }
                      className="h-9 w-32 rounded-lg border border-line bg-surface px-1.5 text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (await confirm({ title: 'Excluir esta avaliação de exames?', confirmLabel: 'Excluir', danger: true })) {
                          updatePatient(patient.id, (p) => ({ ...p, exams: p.exams.filter((x) => x.id !== evaluation.id) }))
                          toast.success('Avaliação excluída')
                        }
                      }}
                      className="mt-1 inline-flex cursor-pointer items-center gap-1 hover:text-danger"
                    >
                      <Trash2 className="size-3" aria-hidden />
                      Excluir
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            {examGroups.map((group) => {
              const exams = onlyAltered ? group.exams.filter((exam) => isAltered(exam.id, exam.reference)) : group.exams
              if (exams.length === 0) return null
              return (
                <tbody key={group.title}>
                  <tr>
                    <th scope="colgroup" colSpan={evaluations.length + 2} className="sticky left-0 bg-surface px-5 pt-4 pb-1 text-left text-xs font-bold tracking-wide text-muted uppercase md:px-6">
                      {group.title}
                    </th>
                  </tr>
                  {exams.map((exam) => (
                    <tr key={exam.id} className="border-t border-line">
                      <th scope="row" className="sticky left-0 z-10 w-32 bg-surface px-4 py-1 text-left font-normal sm:px-5 md:px-6 lg:w-auto lg:whitespace-nowrap">
                        {exam.name}
                        <span className="block text-[11px] text-muted lg:hidden">{exam.reference}</span>
                      </th>
                      <td className="hidden px-2 py-1 text-xs whitespace-nowrap text-muted lg:table-cell">{exam.reference}</td>
                      {evaluations.map((evaluation) => {
                        const value = evaluation.values[exam.id] ?? ''
                        const status = examStatus(exam.reference, value)
                        const style = status ? statusStyle[status.mark] : undefined
                        const Icon = style?.icon
                        return (
                          <td key={evaluation.id} className="px-1.5 py-1">
                            <div className="flex items-center gap-1">
                              <input
                                inputMode="decimal"
                                aria-label={`${exam.name}, avaliação de ${evaluation.date}`}
                                value={value}
                                onChange={(e) => setValue(evaluation.id, exam.id, e.target.value)}
                                className={`h-9 w-20 rounded-lg border bg-surface px-2 text-right text-sm tabular-nums ${status && status.mark !== 'ok' ? 'border-danger font-bold' : 'border-line'}`}
                              />
                              <span className="inline-flex size-4 shrink-0" title={status?.label}>
                                {Icon && <Icon className={`size-4 ${style?.className}`} aria-label={status?.label} />}
                              </span>
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              )
            })}
          </table>
        </div>
      ) : (
        <EmptyState title="Nenhuma avaliação de exames ainda" />
      )}
    </SectionCard>
  )
}
