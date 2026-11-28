import { CircleCheck, MailCheck, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { homeFor, Loading, useAuth } from '../data/auth'
import { aceitarConvite, cadastrar, conectado, mensagemDeErro } from '../data/nuvem'
import { useStore } from '../data/store'
import { PasswordInput } from './LoginPage'
import { MIN_PASSWORD } from './PasswordPages'

const inviteErrors: Record<string, string> = {
  'convite invalido ou vencido': 'Este convite já foi usado ou venceu. Peça um novo à Carolyne.',
  'esta conta ja tem uma ficha': 'Esta conta já está ligada a uma ficha. Entre com o e-mail certo ou fale com a Carolyne.',
  'a ficha ja tem conta': 'Esta ficha já tem uma conta ligada. Fale com a Carolyne.',
}

/**
 * /convite/:codigo — a paciente cadastrada no consultório ativa o acesso.
 * Ela entra (ou cria a conta) e o código liga a conta à ficha que já existe, sem duplicar.
 */
export function InvitePage() {
  const { codigo = '' } = useParams()
  const { account, ready, logout } = useAuth()
  const { reload } = useStore()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')

  if (!conectado) {
    return (
      <AuthShell title="Ativar acesso" backTo="/">
        <p className="mt-5 text-sm text-muted">Os convites funcionam quando o site está ligado ao servidor.</p>
      </AuthShell>
    )
  }
  if (!ready) return <Loading />
  if (account && account.role !== 'paciente') return <Navigate to={homeFor(account)} replace />

  async function activate() {
    setBusy(true)
    try {
      await aceitarConvite(codigo)
      await reload()
      toast.success('Acesso ativado')
      navigate('/minha-area', { replace: true })
    } catch (problem) {
      const message = mensagemDeErro(problem)
      setError(inviteErrors[message] ?? message)
    } finally {
      setBusy(false)
    }
  }

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? '')
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement
    field('password').setCustomValidity(text('password').length >= MIN_PASSWORD ? '' : `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`)
    field('confirm').setCustomValidity(text('password') === text('confirm') ? '' : 'As senhas não são iguais.')
    if (!form.reportValidity()) return
    setBusy(true)
    const result = await cadastrar({ name: text('name'), cpf: '', email: text('email'), password: text('password'), criarFicha: false, voltarPara: `convite/${codigo}` })
    setBusy(false)
    if (result === 'confirmar') return setConfirmEmail(text('email'))
    if (typeof result === 'object') setError(result.erro)
    // Com a sessão aberta, a tela volta com a conta e mostra o botão de ativar.
  }

  return (
    <AuthShell title="Ativar meu acesso" backTo="/">
      {account ? (
        account.patientId ? (
          <div className="mt-5 grid gap-3 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <CircleCheck className="size-5 text-brand-700" aria-hidden />
              Esta conta já está ligada à sua ficha.
            </p>
            <Link to="/minha-area" className="font-semibold text-brand-700 underline">
              Ir para a minha área
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 text-sm">
            <p>
              Você entrou como <strong>{account.email}</strong>. Toque abaixo para ligar esta conta à ficha que a Carolyne preparou para você.
            </p>
            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 font-semibold text-danger">
                {error}
              </p>
            )}
            <Button onClick={activate} disabled={busy} className="w-full">
              <CircleCheck className="size-4" aria-hidden />
              {busy ? 'Ativando…' : 'Ativar meu acesso'}
            </Button>
            <button type="button" onClick={logout} className="cursor-pointer text-brand-700 underline">
              Não é você? Sair
            </button>
          </div>
        )
      ) : confirmEmail ? (
        <div role="status" className="mt-5 grid justify-items-center gap-3 text-center text-sm">
          <MailCheck className="size-8 text-brand-700" aria-hidden />
          <p className="font-semibold">Confirme o seu e-mail</p>
          <p className="text-muted">
            Mandamos um link para <strong className="text-ink">{confirmEmail}</strong>. Ao abrir, você volta para esta página para terminar a ativação.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-muted">A Carolyne já preparou a sua ficha. Crie a sua conta para acessar a dieta, as consultas e o diário.</p>
          <form
            onSubmit={createAccount}
            onChange={(event) => {
              setError('')
              for (const element of event.currentTarget.elements) (element as HTMLInputElement).setCustomValidity?.('')
            }}
            className="mt-4 grid gap-4"
          >
            <Field label="Nome completo">
              <input name="name" required autoComplete="name" className={inputClass} />
            </Field>
            <Field label="E-mail">
              <input type="email" name="email" required autoComplete="email" className={inputClass} />
            </Field>
            <Field label="Senha">
              <PasswordInput name="password" autoComplete="new-password" />
            </Field>
            <Field label="Confirmar senha">
              <PasswordInput name="confirm" autoComplete="new-password" />
            </Field>
            {error && (
              <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={busy}>
              <UserPlus className="size-4" aria-hidden />
              {busy ? 'Criando…' : 'Criar conta'}
            </Button>
          </form>
          <p className="mt-5 border-t border-line pt-4 text-center text-sm">
            Já tem conta?{' '}
            <Link to="/login" state={{ from: `/convite/${codigo}` }} className="font-semibold text-brand-700 underline">
              Entrar
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  )
}
