import { whatsappLink } from '@nutri/nucleo/whatsapp'
import { KeyRound, MailCheck, Send } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { contact } from '../config/site'
import { homeFor, Loading, useAuth } from '../data/auth'
import { conectado, enviarLinkDeSenha, nuvem, trocarSenha } from '../data/nuvem'
import { PasswordInput } from './LoginPage'

export const MIN_PASSWORD = 8

const helpLink = whatsappLink(contact.phone, 'Olá, Carolyne! Esqueci a senha da minha conta no site.')

/** /esqueci-senha: pede o e-mail e manda o link para criar uma senha nova. */
export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim()
    setBusy(true)
    const problem = await enviarLinkDeSenha(email)
    setBusy(false)
    if (problem) setError(problem)
    else setSentTo(email)
  }

  return (
    <AuthShell
      title="Esqueci minha senha"
      backTo="/login"
      footer={
        <a href={helpLink} target="_blank" rel="noreferrer" className="mt-5 text-xs font-medium text-brand-700 hover:underline">
          Não recebeu o e-mail? Fale com a Carolyne
        </a>
      }
    >
      {!conectado ? (
        <p className="mt-5 text-sm text-muted">No modo de teste não há envio de e-mail. Peça uma senha nova à sua nutricionista ou à administração do site.</p>
      ) : sentTo ? (
        <div role="status" className="mt-5 grid justify-items-center gap-3 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
            <MailCheck className="size-6" aria-hidden />
          </span>
          <p className="font-semibold">Confira o seu e-mail</p>
          <p className="text-sm text-muted">
            Se <strong className="text-ink">{sentTo}</strong> tiver uma conta, você vai receber um link para criar uma senha nova. Ele vale por 1 hora. Olhe também a caixa de spam.
          </p>
          <Link to="/login" className="text-sm font-semibold text-brand-700 underline">
            Voltar para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
          <p className="text-sm text-muted">Digite o e-mail da sua conta. Vamos mandar um link para você criar uma senha nova.</p>
          <Field label="E-mail">
            <input type="email" name="email" required autoComplete="email" autoFocus onChange={() => setError('')} className={inputClass} />
          </Field>
          {error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            <Send className="size-4" aria-hidden />
            {busy ? 'Enviando…' : 'Enviar link'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/**
 * /nova-senha: aberta pelo link do e-mail (recuperação ou convite). O Supabase lê o link,
 * abre a sessão e aqui a pessoa escolhe a senha. Também serve para trocar a senha estando logada.
 */
export function NewPasswordPage() {
  const { account } = useAuth()
  const navigate = useNavigate()
  const [hasSession, setHasSession] = useState<boolean>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const linkError = new URLSearchParams(window.location.hash.slice(1)).get('error_description')

  useEffect(() => {
    if (!nuvem) return setHasSession(false)
    // O link do e-mail traz a sessão no endereço; o Supabase leva um instante para ler.
    const timer = setTimeout(() => void nuvem!.auth.getSession().then(({ data }) => setHasSession(Boolean(data.session))), 600)
    const { data } = nuvem.auth.onAuthStateChange((_event, session) => session && setHasSession(true))
    return () => {
      clearTimeout(timer)
      data.subscription.unsubscribe()
    }
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const password = String(data.get('password') ?? '')
    const confirmField = form.elements.namedItem('confirm') as HTMLInputElement
    const passwordField = form.elements.namedItem('password') as HTMLInputElement
    passwordField.setCustomValidity(password.length >= MIN_PASSWORD ? '' : `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`)
    confirmField.setCustomValidity(password === data.get('confirm') ? '' : 'As senhas não são iguais.')
    if (!form.reportValidity()) return
    setBusy(true)
    const problem = await trocarSenha(password)
    setBusy(false)
    if (problem) return setError(problem)
    toast.success('Senha nova salva')
    navigate(account ? homeFor(account) : '/login', { replace: true })
  }

  if (hasSession === undefined && !linkError) return <Loading label="Abrindo o link…" />

  return (
    <AuthShell title="Criar senha nova" backTo="/login">
      {!hasSession ? (
        <div className="mt-5 grid gap-3 text-sm">
          <p className="text-muted">{linkError ? 'Este link já foi usado ou venceu.' : 'Abra esta página pelo link que chegou no seu e-mail.'} Peça um link novo:</p>
          <Link to="/esqueci-senha" className="font-semibold text-brand-700 underline">
            Enviar outro link
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          onChange={(event) => {
            setError('')
            for (const element of event.currentTarget.elements) (element as HTMLInputElement).setCustomValidity?.('')
          }}
          className="mt-5 grid gap-4"
        >
          {account && <p className="text-sm text-muted">Conta: {account.email}</p>}
          <div>
            <Field label="Senha nova">
              <PasswordInput name="password" autoComplete="new-password" />
            </Field>
            <p className="mt-1.5 text-xs text-muted">Pelo menos {MIN_PASSWORD} caracteres.</p>
          </div>
          <Field label="Confirmar senha nova">
            <PasswordInput name="confirm" autoComplete="new-password" />
          </Field>
          {error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            <KeyRound className="size-4" aria-hidden />
            {busy ? 'Salvando…' : 'Salvar senha'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
