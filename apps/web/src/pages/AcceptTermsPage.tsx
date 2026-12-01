import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { AuthShell } from '../components/auth/AuthShell'
import { TermsModal } from '../components/auth/TermsModal'
import { Button } from '../components/ui/Button'
import { homeFor, Loading, needsTerms, useAuth } from '../data/auth'
import { aceitarTermos, mensagemDeErro } from '../data/nuvem'
import { useStore } from '../data/store'

/** Primeiro acesso de quem criou a conta pelo Google ou pela Apple: aceita os termos antes de usar a área. */
export function AcceptTermsPage() {
  const { account, ready, logout } = useAuth()
  const { reload } = useStore()
  const [termsOpen, setTermsOpen] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!ready) return <Loading />
  if (!account) return <Navigate to="/login" replace />
  if (!needsTerms(account)) return <Navigate to={homeFor(account)} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await aceitarTermos(data.get('novidades') === 'on')
      // Com o aceite salvo, a conta recarregada leva para a área da paciente.
      await reload()
    } catch (erro) {
      setError(mensagemDeErro(erro))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Falta só um passo" backTo="/">
      <p className="mt-5 text-sm text-muted">
        Sua conta foi criada{account.email ? <> com <strong className="text-ink">{account.email}</strong></> : null}. Para continuar, leia e aceite os termos.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name="terms" required className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-fill" />
          <span>
            Li e concordo com os{' '}
            <button type="button" onClick={() => setTermsOpen(true)} className="cursor-pointer font-semibold text-brand-700 underline">
              termos e condições
            </button>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name="novidades" className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-fill" />
          <span>Quero receber novidades e conteúdos por e-mail (opcional)</span>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={busy}>
          <Check className="size-4" aria-hidden />
          {busy ? 'Salvando…' : 'Aceitar e continuar'}
        </Button>
      </form>
      <button type="button" onClick={logout} className="mt-4 w-full cursor-pointer text-center text-sm font-medium text-muted hover:text-ink hover:underline">
        Sair
      </button>

      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </AuthShell>
  )
}
