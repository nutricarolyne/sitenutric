import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { toast } from 'sonner'
import { AuthShell } from '../components/auth/AuthShell'
import { GoogleIcon } from '../components/landing/ReviewCard'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { contact } from '../config/site'
import { homeFor, useAuth } from '../data/auth'
import { asset } from '../lib/asset'

const helpLink = whatsappLink(contact.phone, 'Olá, Carolyne! Estou com problemas para acessar a minha conta.')

function AppleIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}

/** Ainda sem função: a entrada pelo Google e pela Apple depende do servidor. */
function SocialButton({ provider, icon }: { provider: string; icon: ReactNode }) {
  return (
    <Button variant="secondary" className="w-full" onClick={() => toast.info(`Entrar com ${provider} estará disponível em breve.`)}>
      {icon}
      Entrar com {provider}
    </Button>
  )
}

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
  const [forgot, setForgot] = useState(false)
  const [error, setError] = useState('')

  // Volta ao endereço pedido antes do login, se ele for permitido para esta conta.
  if (account) {
    const from = (location.state as { from?: string } | null)?.from
    const allowed = from && (account.role === 'nutricionista' || from.startsWith('/minha-area') || from.startsWith('/impressao'))
    return <Navigate to={allowed ? from : homeFor(account)} replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const result = login(String(data.get('email') ?? ''), String(data.get('password') ?? ''))
    if ('error' in result) setError(result.error)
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
          <button type="button" onClick={() => setForgot(!forgot)} className="mt-2 cursor-pointer text-sm font-medium text-brand-700 hover:underline">
            Esqueceu a senha?
          </button>
          {forgot && <p className="mt-1 text-sm text-muted">Peça uma nova senha à sua nutricionista ou à administração do site.</p>}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full">
          <ArrowRight className="size-4" aria-hidden />
          Entrar
        </Button>
      </form>

      <div className="mt-3 grid gap-3">
        <SocialButton provider="Google" icon={<GoogleIcon className="size-4" />} />
        <SocialButton provider="Apple" icon={<AppleIcon className="size-4" />} />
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
