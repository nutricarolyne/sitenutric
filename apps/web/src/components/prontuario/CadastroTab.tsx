import { ageFrom, formatShortDate, toDateInput } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { cadastroSections } from '@nutri/nucleo/metodologia/prontuario'
import type { Patient, Payment } from '@nutri/nucleo/types'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { PatientAccessCard } from './PatientAccessCard'
import { RecordForm } from './RecordForm'

const cell = 'h-9 w-full min-w-24 rounded-lg border border-line bg-surface px-2 text-sm'

export function CadastroTab({ patient, onEdit }: { patient: Patient; onEdit: () => void }) {
  const { updatePatient } = useAppData()
  const confirm = useConfirm()

  const change = (id: string, patch: Partial<Payment>) =>
    updatePatient(patient.id, (p) => ({ ...p, payments: p.payments.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))

  const personal = [
    { label: 'Nome completo', value: patient.name },
    { label: 'Data de nascimento', value: patient.birthDate && formatShortDate(patient.birthDate) },
    { label: 'Idade', value: patient.birthDate && `${ageFrom(patient.birthDate)} anos` },
    { label: 'CPF', value: patient.cpf },
    { label: 'Telefone', value: patient.phone },
    { label: 'E-mail', value: patient.email },
    { label: 'Endereço', value: patient.address },
    { label: 'Estado civil', value: patient.maritalStatus },
    { label: 'Profissão', value: patient.profession },
    { label: 'Objetivo principal', value: patient.goal },
  ]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <SectionCard
        title="Dados pessoais"
        action={
          <Button variant="secondary" size="sm" onClick={onEdit}>
            <Pencil className="size-3.5" aria-hidden />
            Editar
          </Button>
        }
      >
        <dl className="grid gap-x-5 gap-y-3 px-5 pb-3 text-sm sm:grid-cols-2 md:px-6">
          {personal.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs font-semibold text-muted">{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>

      <RecordForm patient={patient} sections={cadastroSections} />

      <PatientAccessCard patient={patient} />

      <SectionCard
        title="Financeiro"
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              updatePatient(patient.id, (p) => ({
                ...p,
                payments: [...p.payments, { id: newId('f'), date: toDateInput(new Date()), description: '', amount: '', method: '', paid: false }],
              }))
            }
          >
            <Plus className="size-3.5" aria-hidden />
            Novo lançamento
          </Button>
        }
      >
        {patient.payments.length > 0 ? (
          <div className="overflow-x-auto px-3 pb-2 md:px-4">
            <table className="w-full text-sm">
              <thead className="text-xs whitespace-nowrap text-muted">
                <tr>
                  {['Data', 'Consulta', 'Valor', 'Forma de pagamento', 'Pago?', 'Observação', ''].map((label) => (
                    <th key={label} scope="col" className="px-1.5 pb-2 text-left font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {patient.payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="p-1">
                      <input type="date" aria-label="Data" value={payment.date} onChange={(e) => change(payment.id, { date: e.target.value })} className={cell} />
                    </td>
                    <td className="p-1">
                      <input aria-label="Consulta" value={payment.description} onChange={(e) => change(payment.id, { description: e.target.value })} className={cell} />
                    </td>
                    <td className="p-1">
                      <input aria-label="Valor" inputMode="decimal" value={payment.amount} onChange={(e) => change(payment.id, { amount: e.target.value })} className={cell} />
                    </td>
                    <td className="p-1">
                      <input aria-label="Forma de pagamento" value={payment.method} onChange={(e) => change(payment.id, { method: e.target.value })} className={cell} />
                    </td>
                    <td className="p-1 text-center">
                      <input type="checkbox" aria-label="Pago" checked={payment.paid} onChange={(e) => change(payment.id, { paid: e.target.checked })} className="size-4" />
                    </td>
                    <td className="p-1">
                      <input aria-label="Observação" value={payment.notes ?? ''} onChange={(e) => change(payment.id, { notes: e.target.value })} className={cell} />
                    </td>
                    <td className="p-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Excluir lançamento"
                        onClick={async () => {
                          if (await confirm({ title: 'Excluir este lançamento?', confirmLabel: 'Excluir', danger: true })) {
                            updatePatient(patient.id, (p) => ({ ...p, payments: p.payments.filter((x) => x.id !== payment.id) }))
                            toast.success('Lançamento excluído')
                          }
                        }}
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Nenhum lançamento ainda" />
        )}
      </SectionCard>
    </div>
  )
}
