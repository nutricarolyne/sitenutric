import { addMonths, format, startOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, CircleAlert, Clock, Plus, Wallet } from 'lucide-react'
import { useState } from 'react'
import { EntryModal, FinanceList, money } from '../components/financeiro/Finance'
import { Button } from '../components/ui/Button'
import { SectionCard, StatTile } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

/**
 * Financeiro: lançamentos manuais de consultas e pacotes (com parcelas), vencimentos, pagos e pendentes.
 * Pagamento só conta quando a Carolyne registra; não há cobrança online.
 */
export function FinancePage() {
  const { entries } = useAppData()
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [open, setOpen] = useState(false)
  const key = format(month, 'yyyy-MM')
  const today = new Date().toISOString().slice(0, 10)

  const ofMonth = entries.filter((e) => e.dueDate.startsWith(key) || e.paidAt?.startsWith(key))
  const received = entries.filter((e) => e.paidAt?.startsWith(key)).reduce((t, e) => t + e.amountCents, 0)
  const pending = entries.filter((e) => !e.paidAt && e.dueDate.startsWith(key)).reduce((t, e) => t + e.amountCents, 0)
  const overdue = entries.filter((e) => !e.paidAt && e.dueDate < today)
  const overdueTotal = overdue.reduce((t, e) => t + e.amountCents, 0)

  return (
    <>
      <PageHeader
        title="Financeiro"
        subtitle="Consultas e pacotes, vencimentos e pagamentos. Lançados por você; nada é cobrado automaticamente."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="size-4" aria-hidden />
            Novo lançamento
          </Button>
        }
      />
      <div className="mb-4 flex items-center gap-2">
        <Button variant="ghost" size="sm" aria-label="Mês anterior" onClick={() => setMonth((m) => addMonths(m, -1))}>
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <p className="min-w-40 text-center font-display text-xl text-brand-900 first-letter:uppercase">{format(month, "MMMM 'de' yyyy", { locale: ptBR })}</p>
        <Button variant="ghost" size="sm" aria-label="Próximo mês" onClick={() => setMonth((m) => addMonths(m, 1))}>
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
      {/* Valores em reais são longos: cada cartão tem no mínimo 13rem, e as colunas se ajustam à largura. */}
      <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-3">
        <StatTile icon={Wallet} tone="lime" label="Recebido no mês" value={money(received)} />
        <StatTile icon={Clock} tone="peach" label="A receber no mês" value={money(pending)} />
        <StatTile icon={CircleAlert} tone="lilac" label="Vencido (todos os meses)" value={money(overdueTotal)} hint={`${overdue.length} lançamento(s)`} />
      </div>
      <SectionCard title="Lançamentos do mês">
        <FinanceList entries={ofMonth} showPatient />
      </SectionCard>
      {overdue.length > 0 && (
        <div className="mt-5">
          <SectionCard title="Vencidos">
            <FinanceList entries={overdue} showPatient />
          </SectionCard>
        </div>
      )}
      <EntryModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}
