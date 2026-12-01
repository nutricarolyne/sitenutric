import { cpfDigits, formatCpf, isValidCpf } from '@nutri/nucleo/cpf'
import type { Account } from '@nutri/nucleo/types'
import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { finalizarCadastro, mensagemDeErro } from '../../data/nuvem'
import { useAppData, useStore } from '../../data/store'
import { Button } from '../ui/Button'
import { Field, inputClass } from '../ui/Field'
import { Modal } from '../ui/Modal'

/**
 * Primeiro acesso de quem entrou pelo Google ou pela Apple: completa nome, CPF e celular (como no "Criar conta")
 * e aceita os termos. A janela não fecha antes disso; dá para sair da conta.
 */
export function FinishSignUpModal({ account, onLogout }: { account: Account; onLogout: () => void }) {
  const { patients } = useAppData()
  const { reload } = useStore()
  const ficha = patients.find((patient) => patient.id === account.patientId)
  const [cpf, setCpf] = useState(() => formatCpf(ficha?.cpf ?? ''))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const cpfField = form.elements.namedItem('cpf') as HTMLInputElement
    cpfField.setCustomValidity(isValidCpf(cpf) ? '' : 'Confira o CPF: os números não batem.')
    if (!form.reportValidity()) return

    setBusy(true)
    setError('')
    try {
      await finalizarCadastro({
        name: String(data.get('name') ?? ''),
        cpf: cpfDigits(cpf),
        phone: String(data.get('phone') ?? ''),
        novidades: data.get('novidades') === 'on',
      })
      // Com o cadastro salvo, a conta recarregada não pede mais e a janela sai.
      await reload()
    } catch (erro) {
      setError(mensagemDeErro(erro))
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={() => undefined} title="Finalize seu cadastro" dismissible={false}>
      <p className="-mt-2 mb-5 text-sm text-muted">
        Sua conta foi criada{account.email ? <> com <strong className="text-ink">{account.email}</strong></> : null}. Confira os seus dados para a Carolyne
        preparar o seu atendimento.
      </p>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <Field label="Nome completo">
          <input name="name" required autoComplete="name" defaultValue={account.name ?? ficha?.name ?? ''} className={inputClass} />
        </Field>
        <Field label="CPF">
          <input
            name="cpf"
            required
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={cpf}
            onChange={(event) => {
              event.target.setCustomValidity('')
              setCpf(formatCpf(event.target.value))
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Celular / WhatsApp com DDD">
          <input
            type="tel"
            name="phone"
            required
            autoComplete="tel"
            inputMode="tel"
            placeholder="(31) 90000-0000"
            defaultValue={ficha?.phone ?? account.phone ?? ''}
            className={inputClass}
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name="terms" required className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-fill" />
          <span>
            Li e concordo com os{' '}
            <Link to="/termos" target="_blank" className="font-semibold text-brand-700 underline">
              termos e condições
            </Link>{' '}
            e a{' '}
            <Link to="/privacidade" target="_blank" className="font-semibold text-brand-700 underline">
              política de privacidade
            </Link>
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
          {busy ? 'Salvando…' : 'Concluir cadastro'}
        </Button>
      </form>
      <button type="button" onClick={onLogout} className="mt-4 w-full cursor-pointer text-center text-sm font-medium text-muted hover:text-ink hover:underline">
        Sair da conta
      </button>
    </Modal>
  )
}
