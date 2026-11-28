import { formatShortDate } from '@nutri/nucleo/dates'
import type { FinanceEntry, PaymentMethod } from '@nutri/nucleo/types'
import { CheckCircle2, Pencil, Plus, Printer, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAppData } from '../../data/store'
import { Badge } from '../ui/Badge'
import { Button, buttonClass } from '../ui/Button'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass } from '../ui/Field'
import { Modal } from '../ui/Modal'

export const methodLabels: Record<PaymentMethod, string> = { pix: 'Pix', dinheiro: 'Dinheiro', cartao: 'Cartão', transferencia: 'Transferência', outro: 'Outro' }

export const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const today = () => new Date().toISOString().slice(0, 10)

/** Situação do lançamento: pago, vencido ou a vencer. Só a nutricionista marca como pago. */
export function entryStatus(entry: FinanceEntry) {
  if (entry.paidAt) return { tone: 'good' as const, label: `Pago em ${formatShortDate(entry.paidAt)}` }
  if (entry.dueDate < today()) return { tone: 'danger' as const, label: `Venceu em ${formatShortDate(entry.dueDate)}` }
  return { tone: 'warn' as const, label: `Vence em ${formatShortDate(entry.dueDate)}` }
}

/** Lista de lançamentos com ações. Sem patientId, mostra a paciente de cada um. */
export function FinanceList({ entries, showPatient = false }: { entries: FinanceEntry[]; showPatient?: boolean }) {
  const { patients, saveEntry, deleteEntry } = useAppData()
  const confirm = useConfirm()
  const [editing, setEditing] = useState<FinanceEntry>()
  const sorted = [...entries].sort((a, b) => b.dueDate.localeCompare(a.dueDate))
  if (sorted.length === 0) return <p className="px-5 pb-4 text-sm text-muted md:px-6">Nenhum lançamento.</p>

  return (
    <>
      <ul className="divide-y divide-line">
        {sorted.map((entry) => {
          const status = entryStatus(entry)
          const patient = patients.find((p) => p.id === entry.patientId)
          return (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 px-5 py-3 md:px-6">
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-semibold">
                  {entry.description}
                  {entry.installment && <span className="ml-1.5 text-xs text-muted">parcela {entry.installment}</span>}
                </p>
                <p className="text-xs text-muted">
                  {showPatient && (patient?.name ?? 'Sem paciente')}
                  {showPatient && ' · '}
                  {entry.method ? methodLabels[entry.method] : 'Forma não informada'}
                </p>
              </div>
              <p className="font-bold tabular-nums">{money(entry.amountCents)}</p>
              <Badge tone={status.tone}>{status.label}</Badge>
              <div className="flex gap-1">
                {!entry.paidAt && (
                  <Button size="sm" variant="secondary" onClick={() => saveEntry({ ...entry, paidAt: today() })}>
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    Registrar pagamento
                  </Button>
                )}
                {entry.paidAt && (
                  <Link to={`/impressao/recibo/${entry.id}`} target="_blank" className={buttonClass('ghost', 'sm')} aria-label="Recibo">
                    <Printer className="size-4" aria-hidden />
                  </Link>
                )}
                <Button size="sm" variant="ghost" aria-label="Editar" onClick={() => setEditing(entry)}>
                  <Pencil className="size-4" aria-hidden />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Excluir"
                  onClick={async () => (await confirm({ title: `Excluir "${entry.description}"?`, message: 'O lançamento sai do financeiro.', confirmLabel: 'Excluir', danger: true })) && deleteEntry(entry.id)}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <EntryModal open={Boolean(editing)} entry={editing} onClose={() => setEditing(undefined)} />
    </>
  )
}

/** Novo lançamento ou edição. Pacote em parcelas cria um lançamento por mês. */
export function EntryModal({ open, entry, patientId, onClose }: { open: boolean; entry?: FinanceEntry; patientId?: string; onClose: () => void }) {
  const { patients, saveEntry } = useAppData()
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (k: string) => String(data.get(k) ?? '').trim()
    const cents = Math.round(Number(text('valor').replace(/\./g, '').replace(',', '.')) * 100)
    if (!text('descricao')) return setError('Escreva a descrição.')
    if (!Number.isFinite(cents) || cents <= 0) return setError('Confira o valor.')
    const base = {
      patientId: text('paciente') || undefined,
      description: text('descricao'),
      method: (text('forma') || undefined) as PaymentMethod | undefined,
      notes: text('observacoes') || undefined,
    }
    const parcelas = entry ? 1 : Math.max(1, Math.min(24, Number(text('parcelas')) || 1))
    const first = new Date(`${text('vencimento')}T12:00:00`)
    for (let i = 0; i < parcelas; i++) {
      const due = new Date(first.getFullYear(), first.getMonth() + i, first.getDate())
      saveEntry({
        ...base,
        id: entry?.id,
        amountCents: entry ? cents : Math.round(cents / parcelas),
        dueDate: due.toISOString().slice(0, 10),
        paidAt: entry ? text('pago') || undefined : i === 0 ? text('pago') || undefined : undefined,
        installment: parcelas > 1 ? `${i + 1}/${parcelas}` : entry?.installment,
      })
    }
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={entry ? 'Editar lançamento' : 'Novo lançamento'}>
      <form onSubmit={submit} onChange={() => setError('')} className="grid gap-3">
        <Field label="Paciente">
          <select name="paciente" defaultValue={entry?.patientId ?? patientId ?? ''} className={inputClass}>
            <option value="">Sem paciente</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Descrição">
          <input name="descricao" defaultValue={entry?.description} placeholder="Ex.: Consulta de retorno, Pacote 3 meses" maxLength={200} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={entry ? 'Valor (R$)' : 'Valor total (R$)'}>
            <input name="valor" inputMode="decimal" defaultValue={entry ? (entry.amountCents / 100).toFixed(2).replace('.', ',') : ''} placeholder="350,00" className={inputClass} />
          </Field>
          {!entry && (
            <Field label="Parcelas">
              <input name="parcelas" type="number" min={1} max={24} defaultValue={1} className={inputClass} />
            </Field>
          )}
          <Field label={entry ? 'Vencimento' : 'Primeiro vencimento'}>
            <input name="vencimento" type="date" required defaultValue={entry?.dueDate ?? today()} className={inputClass} />
          </Field>
          <Field label="Forma">
            <select name="forma" defaultValue={entry?.method ?? 'pix'} className={inputClass}>
              <option value="">Não informada</option>
              {Object.entries(methodLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Pago em (deixe vazio se pendente)">
            <input name="pago" type="date" defaultValue={entry?.paidAt ?? ''} className={inputClass} />
          </Field>
        </div>
        <Field label="Observações">
          <input name="observacoes" defaultValue={entry?.notes} className={inputClass} />
        </Field>
        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <Button type="submit">
          <Plus className="size-4" aria-hidden />
          Salvar
        </Button>
      </form>
    </Modal>
  )
}
