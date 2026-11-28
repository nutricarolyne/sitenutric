import { cpfDigits, formatCpf, isValidCpf } from '@nutri/nucleo/cpf'
import { MailCheck, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { AuthShell } from '../components/auth/AuthShell'
import { Button } from '../components/ui/Button'
import { Field, inputClass } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { homeFor, useAuth } from '../data/auth'
import { cadastrar, conectado } from '../data/nuvem'
import { useAppData } from '../data/store'
import { PasswordInput } from './LoginPage'

const MIN_PASSWORD = 8

const errorMessages = {
  email: 'Este e-mail já tem uma conta. Use “Entrar” na tela de login.',
  cpf: 'Este CPF já tem uma conta. Use “Entrar” na tela de login.',
  fechado: 'Os cadastros pelo site estão fechados no momento.',
}

export function SignUpPage() {
  const { account, startSession } = useAuth()
  const { createAccount, settings } = useAppData()
  const [cpf, setCpf] = useState('')
  const [termsOpen, setTermsOpen] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')

  if (account) return <Navigate to={homeFor(account)} replace />

  // O site tem uma nutricionista só: quem cria conta aqui é sempre paciente.
  if (!settings.patientSignUp) {
    return (
      <AuthShell title="Criar conta" backTo="/login">
        <p className="mt-5 text-sm text-muted">Os cadastros pelo site estão fechados no momento. Fale com a sua nutricionista para receber o seu acesso.</p>
      </AuthShell>
    )
  }

  /** Ao mexer em qualquer campo, as mensagens antigas saem; o envio confere tudo de novo. */
  function clearErrors(event: FormEvent<HTMLFormElement>) {
    setError('')
    for (const element of event.currentTarget.elements) (element as HTMLInputElement).setCustomValidity?.('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (key: string) => String(data.get(key) ?? '')
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement
    const password = text('password')
    // Regras que o navegador não conhece viram a mensagem do próprio campo; ele leva o foco ao primeiro com erro.
    field('cpf').setCustomValidity(isValidCpf(cpf) ? '' : 'Confira o CPF: os números não batem.')
    field('password').setCustomValidity(password.length >= MIN_PASSWORD ? '' : `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`)
    field('confirm').setCustomValidity(password === text('confirm') ? '' : 'As senhas não são iguais.')
    if (!form.reportValidity()) return

    if (conectado) {
      setBusy(true)
      const result = await cadastrar({ name: text('name'), cpf: cpfDigits(cpf), email: text('email'), password, phone: text('phone'), criarFicha: true, voltarPara: 'login', novidades: data.get('novidades') === 'on' })
      setBusy(false)
      if (result === 'confirmar') return setConfirmEmail(text('email'))
      if (typeof result === 'object') {
        if (result.campo) {
          field(result.campo).setCustomValidity(result.erro)
          return void form.reportValidity()
        }
        setError(result.erro)
      }
      // 'entrou': a conta aparece e a página leva para a área da paciente.
      return
    }

    const result = createAccount({ name: text('name'), cpf: cpfDigits(cpf), email: text('email'), password })
    if ('error' in result) {
      if (result.error === 'fechado') return setError(errorMessages.fechado)
      field(result.error).setCustomValidity(errorMessages[result.error])
      return void form.reportValidity()
    }
    startSession(result.account)
  }

  return (
    <AuthShell
      title="Criar conta"
      backTo="/login"
      footer={
        <p className="mt-5 text-center text-sm">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-semibold text-brand-700 underline">
            Entrar
          </Link>
        </p>
      }
    >
      {confirmEmail ? (
        <div role="status" className="mt-5 grid justify-items-center gap-3 text-center text-sm">
          <MailCheck className="size-8 text-brand-700" aria-hidden />
          <p className="font-semibold">Confirme o seu e-mail</p>
          <p className="text-muted">
            Mandamos um link para <strong className="text-ink">{confirmEmail}</strong>. Abra o link para ativar a conta e depois entre com o seu e-mail e senha.
          </p>
          <Link to="/login" className="font-semibold text-brand-700 underline">
            Ir para o login
          </Link>
        </div>
      ) : (
      <form onSubmit={handleSubmit} onChange={clearErrors} className="mt-5 grid gap-4">
        <Field label="Nome completo">
          <input name="name" required autoComplete="name" autoFocus className={inputClass} />
        </Field>
        <Field label="CPF">
          <input
            name="cpf"
            required
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => setCpf(formatCpf(event.target.value))}
            className={inputClass}
          />
        </Field>

        <Field label="E-mail">
          <input type="email" name="email" required autoComplete="email" className={inputClass} />
        </Field>
        <Field label="Celular / WhatsApp com DDD">
          <input type="tel" name="phone" required={conectado} autoComplete="tel" inputMode="tel" placeholder="(31) 90000-0000" className={inputClass} />
        </Field>
        <div>
          <Field label="Senha">
            <PasswordInput name="password" autoComplete="new-password" />
          </Field>
          <p className="mt-1.5 text-xs text-muted">Pelo menos {MIN_PASSWORD} caracteres.</p>
        </div>
        <Field label="Confirmar senha">
          <PasswordInput name="confirm" autoComplete="new-password" />
        </Field>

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
          <UserPlus className="size-4" aria-hidden />
          {busy ? 'Criando…' : 'Criar conta'}
        </Button>
      </form>
      )}

      <Modal open={termsOpen} onClose={() => setTermsOpen(false)} title="Termos e condições">
        {/* O texto definitivo depende da Carolyne e de revisão jurídica. */}
        <div className="grid gap-3 text-sm text-muted">
          <p>O texto dos termos e condições ainda será definido.</p>
          {!conectado && <p>Enquanto o site estiver em modo de teste, use apenas dados fictícios.</p>}
        </div>
        <Button className="mt-5 w-full" onClick={() => setTermsOpen(false)}>
          Entendi
        </Button>
      </Modal>
    </AuthShell>
  )
}
