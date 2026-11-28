import { Link } from 'react-router'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <Card>
      <EmptyState title="Página não encontrada">
        <Link to="/painel" className="font-medium text-brand-700 hover:underline">
          Voltar para o início
        </Link>
      </EmptyState>
    </Card>
  )
}
