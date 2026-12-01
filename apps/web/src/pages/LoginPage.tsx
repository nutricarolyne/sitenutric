import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { AuthShell } from '../components/auth/AuthShell'
import { SocialLogin } from '../components/auth/SocialLogin'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { contact } from '../config/site'
import { homeFor, useAuth } from '../data/auth'
import { conectado, erroDoLoginSocial, naJanelaDeLogin } from '../data/nuvem'
import { asset } from '../lib/asset'

const helpLink = whatsappLink(contact.phone, 'Olá, Carolyne! Estou com problemas para acessar a minha conta.')

/** Campo de senha com o botão de mostrar e ocultar. */
export function PasswordInput({ name, autoComplete, onChange }: { name: string; autoComplete: string; onChange?: () => void }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input type={visible ? 'text' : 'password'} name={name} required autoComplete={autoComplete} onChange={onChange} className={`${inputClass} pr-11`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        className="absolute top-0 right-0 inline-flex size-11 cursor-pointer items-center justify-center text-muted hover:text-ink"
      >
        {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  )
}

export function LoginPage() {
  const { account, login } = useAuth()
  const location = useLocation()
  // Na volta do Google/Apple com erro (cadastro fechado, login cancelado), o aviso aparece aqui.
  const [error, setError] = useState(() => (conectado ? (erroDoLoginSocial() ?? '') : ''))
  const [busy, setBusy] = useState(false)

  // Dentro da janela flutuante do Google/Apple: o site, atrás, já recebeu o login; esta janela fecha sozinha.
  if (account && naJanelaDeLogin()) {
    return (
      <AuthShell title="Pronto!" backTo="/">
        <p className="mt-5 text-sm text-muted">Você entrou na sua conta. Esta janela fecha sozinha; se continuar aberta, pode fechá-la e voltar ao site.</p>
      </AuthShell>
    )
  }

  // Volta ao endereço pedido antes do login, se ele for permitido para esta conta.
  if (account) {
    const from = (location.state as { from?: string } | null)?.from
    const allowed = from && (account.role === 'nutricionista' || from.startsWith('/minha-area') || from.startsWith('/impressao') || from.startsWith('/convite') || from.startsWith('/nova-senha'))
    return <Navigate to={allowed ? from : homeFor(account)} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    const result = await login(String(data.get('email') ?? ''), String(data.get('password') ?? ''))
    setBusy(false)
    if (result) setError(result)
  }

  return (
    <AuthShell
      title="Acesse sua conta"
      backTo="/"
      footer={
        <>
          <p className="mt-5 text-center text-sm">
            Ainda não é paciente?{' '}
            <a href={asset('/#agendar')} className="font-semibold text-brand-700 underline">
              Agende uma consulta
            </a>
          </p>
          <a href={helpLink} target="_blank" rel="noreferrer" className="mt-2 text-xs font-medium text-brand-700 hover:underline">
            Problemas para acessar sua conta?
          </a>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <Field label="E-mail">
          <input type="email" name="email" required autoComplete="username" autoFocus onChange={() => setError('')} className={inputClass} />
        </Field>
        <div>
          <Field label="Senha">
            <PasswordInput name="password" autoComplete="current-password" onChange={() => setError('')} />
          </Field>
          <Link to="/esqueci-senha" className="mt-2 inline-block text-sm font-medium text-brand-700 hover:underline">
            Esqueceu a senha?
          </Link>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={busy}>
          <ArrowRight className="size-4" aria-hidden />
          {busy ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      <div className="mt-3">
        <SocialLogin />
      </div>

      <p className="mt-5 border-t border-line pt-4 text-center text-sm">
        Não tem uma conta?{' '}
        <Link to="/criar-conta" className="font-semibold text-brand-700 underline">
          Criar conta
        </Link>
      </p>
    </AuthShell>
  )
}
