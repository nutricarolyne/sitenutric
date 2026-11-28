import type { Patient } from '@nutri/nucleo/types'
import { KeyRound, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass } from '../ui/Field'

/** A nutricionista libera o login da paciente; a senha só aparece no momento em que é gerada. */
export function PatientAccessCard({ patient }: { patient: Patient }) {
  const { accounts, grantPatientAccess, revokePatientAccess } = useAppData()
  const confirm = useConfirm()
  const account = accounts.find((item) => item.patientId === patient.id)
  const [email, setEmail] = useState(account?.email ?? patient.email ?? '')
  const [password, setPassword] = useState<string>()
  const [error, setError] = useState('')

  function generate() {
    const normalized = email.trim().toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(normalized)) {
      setError('Informe um e-mail válido.')
      return
    }
    if (accounts.some((item) => item.email === normalized && item.patientId !== patient.id)) {
      setError('Este e-mail já é usado em outra conta.')
      return
    }
    setError('')
    setPassword(grantPatientAccess(patient.id, normalized))
  }

  return (
    <SectionCard title="Acesso da paciente">
      <div className="grid gap-3 px-5 pb-3 md:px-6">
        <p className="text-sm text-muted">
          {account ? 'Esta paciente já pode entrar na área dela.' : 'Crie um login para ela ver a dieta, a evolução e as consultas.'}
        </p>
        <Field label="E-mail de acesso">
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            autoComplete="off"
            className={inputClass}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        {password && (
          <div role="status" className="rounded-xl bg-brand-50 p-3 text-sm">
            <p className="font-bold">Senha gerada</p>
            <p className="mt-1 select-all font-mono text-lg tracking-wide">{password}</p>
            <p className="mt-1 text-xs text-muted">Anote e entregue à paciente. Ela não aparece de novo depois de sair desta tela.</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant={account ? 'secondary' : 'primary'} onClick={generate}>
            <KeyRound className="size-4" aria-hidden />
            {account ? 'Gerar nova senha' : 'Criar acesso'}
          </Button>
          {account && (
            <Button
              variant="ghost"
              onClick={async () => {
                if (await confirm({ title: `Remover o acesso de ${patient.name}?`, message: 'Ela deixa de entrar na área da paciente. A ficha continua aqui.', confirmLabel: 'Remover acesso', danger: true })) {
                  revokePatientAccess(patient.id)
                  setPassword(undefined)
                }
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              Remover acesso
            </Button>
          )}
        </div>

        <p className="rounded-xl bg-warn-soft px-3 py-2 text-xs text-warn">
          Modo de teste: este acesso só funciona neste navegador. Não entregue a pacientes reais até o servidor estar pronto.
        </p>
      </div>
    </SectionCard>
  )
}
