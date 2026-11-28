import { Hourglass, LogOut } from 'lucide-react'
import { Navigate } from 'react-router'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { homeFor, useAuth } from '../data/auth'

/** Nutricionista recém-cadastrada espera aqui até o admin aprovar. */
export function WaitingApprovalPage() {
  const { account, logout } = useAuth()
  if (!account) return <Navigate to="/login" replace />
  if (account.status !== 'pendente') return <Navigate to={homeFor(account)} replace />

  return (
    <AuthShell title="Cadastro em análise" backTo="/">
      <div className="mt-5 grid justify-items-center gap-3 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-warn-soft text-warn">
          <Hourglass className="size-6" aria-hidden />
        </span>
        <p className="font-semibold">Recebemos o seu cadastro{account.name ? `, ${account.name.split(' ')[0]}` : ''}.</p>
        <p className="text-sm text-muted">
          O painel de atendimento abre assim que a administração aprovar a sua conta. Depois disso, é só entrar com o e-mail <strong className="text-ink">{account.email}</strong>.
        </p>
        <Button variant="secondary" className="mt-2 w-full" onClick={logout}>
          <LogOut className="size-4" aria-hidden />
          Sair
        </Button>
      </div>
    </AuthShell>
  )
}
