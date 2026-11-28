import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { EntryModal, FinanceList, money } from './Finance'

/** Financeiro de uma paciente, na ficha. */
export function PatientFinance({ patientId }: { patientId: string }) {
  const { entries, patients } = useAppData()
  const [open, setOpen] = useState(false)
  const mine = entries.filter((e) => e.patientId === patientId)
  const patient = patients.find((p) => p.id === patientId)
  const paid = mine.filter((e) => e.paidAt).reduce((t, e) => t + e.amountCents, 0)
  const pending = mine.filter((e) => !e.paidAt).reduce((t, e) => t + e.amountCents, 0)
  // Pagamentos antigos (do cadastro presencial) continuam visíveis enquanto não forem lançados aqui.
  const legacy = patient?.payments ?? []

  return (
    <SectionCard
      title="Financeiro"
      action={
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden />
          Lançamento
        </Button>
      }
    >
      <p className="px-5 pb-2 text-sm text-muted md:px-6">
        Pago: <strong>{money(paid)}</strong> · Pendente: <strong>{money(pending)}</strong>
      </p>
      <FinanceList entries={mine} />
      {legacy.length > 0 && (
        <div className="mx-5 mt-2 rounded-2xl bg-canvas/70 p-3 text-sm md:mx-6">
          <p className="font-semibold">Anotados no cadastro</p>
          <ul className="mt-1 grid gap-0.5 text-muted">
            {legacy.map((p) => (
              <li key={p.id}>
                {p.date.split('-').reverse().join('/')} · {p.description} · R$ {p.amount} · {p.method} · {p.paid ? 'pago' : 'pendente'}
              </li>
            ))}
          </ul>
        </div>
      )}
      <EntryModal open={open} patientId={patientId} onClose={() => setOpen(false)} />
    </SectionCard>
  )
}
