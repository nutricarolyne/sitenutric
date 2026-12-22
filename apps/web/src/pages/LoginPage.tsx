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
import { manterConectado } from '../data/storage'
import { asset } from '../lib/asset'
import { noApp } from '../lib/nativo'

const daPaciente = ['/minha-area', '/impressao', '/convite', '/nova-senha']

function voltaPermitida(role: string, from: string) {
  if (role === 'admin') return from.startsWith('/admin')
  if (role === 'paciente') return daPaciente.some((p) => from.startsWith(p))
  return !from.startsWith('/minha-area') && !from.startsWith('/admin')
}

const helpLink = whatsappLink(contact.phone, 'Olá, Carolyne! Estou com problemas para acessar a minha conta.')
const bookingLink = whatsappLink(contact.phone, contact.whatsappMessage)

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
  // Na volta do Google com erro (cadastro fechado, login cancelado), o aviso aparece aqui.
  const [error, setError] = useState(() => (conectado ? (erroDoLoginSocial() ?? '') : ''))
  const [busy, setBusy] = useState(false)

  // Dentro da janela flutuante do Google: o site, atrás, já recebeu o login; esta janela fecha sozinha.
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
    // Só volta para a tela pedida se ela for da área desta conta. Assim, quem entra depois que outra
    // pessoa saiu (no mesmo aparelho) não passa pela tela da conta anterior.
    const allowed = from && voltaPermitida(account.role, from)
    return <Navigate to={allowed ? from : homeFor(account)} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    const result = await login(String(data.get('email') ?? ''), String(data.get('password') ?? ''), data.get('manter') === 'on')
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
            {/* No app não existe a página principal: agenda direto pelo WhatsApp. */}
            <a href={noApp ? bookingLink : asset('/#agendar')} target={noApp ? '_blank' : undefined} rel="noreferrer" className="font-semibold text-brand-700 underline">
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
          {/* Na mesma linha, para a tela caber no celular sem rolar. */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name="manter" defaultChecked={manterConectado()} className="size-4.5 shrink-0 cursor-pointer accent-fill" />
              Manter conectado
            </label>
            <Link to="/esqueci-senha" className="text-sm font-medium text-brand-700 hover:underline">
              Esqueceu a senha?
            </Link>
          </div>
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
