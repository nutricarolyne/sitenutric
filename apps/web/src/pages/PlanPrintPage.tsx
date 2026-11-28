import { Printer } from 'lucide-react'
import { useParams } from 'react-router'
import '@fontsource/playfair-display/800.css'
import { PlanDocument } from '../components/plans/PlanDocument'
import { Button } from '../components/ui/Button'
import { useAuth } from '../data/auth'
import { useAppData } from '../data/store'
import { asset } from '../lib/asset'

/** Reproduz o documento do Word sobre o papel timbrado da Carolyne. */
export function PlanPrintPage() {
  const { planId } = useParams()
  const { plans, patients } = useAppData()
  const { account } = useAuth()
  const plan = plans.find((p) => p.id === planId)
  const patient = patients.find((p) => p.id === plan?.patientId)
  // A nutricionista só abre as próprias dietas; a paciente, só a própria dieta em uso.
  const allowed = (account?.role === 'nutricionista' && plan?.ownerId === account.id) || (plan?.patientId === account?.patientId && plan?.status === 'ativo')

  if (!plan || !allowed) return <p className="p-8">Plano não encontrado.</p>

  return (
    <div className="plan-print">
      <div className="plan-print-toolbar">
        <p className="text-sm text-muted">Para gerar o PDF, escolha "Salvar como PDF" na janela de impressão.</p>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden />
          Imprimir ou salvar PDF
        </Button>
      </div>
      <img src={asset('/marca/papel-timbrado.jpg')} alt="" className="plan-print-paper" />
      {/* Cabeçalho e rodapé vazios repetem as margens do papel timbrado em todas as páginas. */}
      <table className="plan-print-table">
        <thead>
          <tr>
            <td>
              <div className="plan-print-top" />
            </td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <PlanDocument plan={plan} patientName={patient?.name} />
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>
              <div className="plan-print-bottom" />
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
