import { whatsappLink } from '@nutri/nucleo/whatsapp'
import type { Patient } from '@nutri/nucleo/types'
import { Copy, KeyRound, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { conectado, criarConvite, linkDoSite, mensagemDeErro } from '../../data/nuvem'
import { useProfile } from '../../data/profile'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass } from '../ui/Field'
import { WhatsAppIcon } from '../ui/WhatsAppIcon'

export function PatientAccessCard({ patient }: { patient: Patient }) {
  return conectado ? <InviteAccessCard patient={patient} /> : <LocalAccessCard patient={patient} />
}

/**
 * Com o servidor: a nutricionista gera um convite de uso único (vale 7 dias) e manda o link.
 * A paciente cria a própria senha; ninguém vê nem entrega senha.
 */
function InviteAccessCard({ patient }: { patient: Patient }) {
  const { accounts, revokePatientAccess } = useAppData()
  const profile = useProfile()
  const confirm = useConfirm()
  const account = accounts.find((item) => item.patientId === patient.id)
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)

  async function generate() {
    setBusy(true)
    try {
      setLink(linkDoSite(`convite/${await criarConvite(patient.id)}`))
    } catch (error) {
      toast.error(mensagemDeErro(error))
    } finally {
      setBusy(false)
    }
  }

  const message = `Olá, ${patient.name.split(' ')[0]}! Aqui é a ${profile.shortName}. Este é o link para você ativar o seu acesso à área da paciente (vale por 7 dias): ${link}`

  return (
    <SectionCard title="Acesso da paciente">
      <div className="grid gap-3 px-5 pb-3 md:px-6">
        {account ? (
          <>
            <p className="text-sm">
              Esta paciente já entra na área dela com <strong>{account.email}</strong>.
            </p>
            <p className="text-xs text-muted">Se ela esquecer a senha, é só usar “Esqueceu a senha?” na tela de login.</p>
            <div>
              <Button
                variant="ghost"
                onClick={async () => {
                  if (await confirm({ title: `Remover o acesso de ${patient.name}?`, message: 'Ela deixa de ver a área da paciente. A ficha continua aqui e dá para mandar um convite novo depois.', confirmLabel: 'Remover acesso', danger: true })) {
                    revokePatientAccess(patient.id)
                  }
                }}
              >
                <Trash2 className="size-4" aria-hidden />
                Remover acesso
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">Gere um convite e mande o link para ela. Ao abrir, ela cria a própria senha e a conta já fica ligada a esta ficha.</p>
            {link && (
              <div role="status" className="grid gap-2 rounded-xl bg-brand-50 p-3 text-sm">
                <p className="font-bold">Convite pronto (vale 7 dias, uso único)</p>
                <p className="break-all font-mono text-xs select-all">{link}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => void navigator.clipboard.writeText(link).then(() => toast.success('Link copiado'))}>
                    <Copy className="size-3.5" aria-hidden />
                    Copiar link
                  </Button>
                  {patient.phone && (
                    <a href={whatsappLink(patient.phone, message)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-brand-700 hover:underline">
                      <WhatsAppIcon className="size-3.5" />
                      Enviar pelo WhatsApp
                    </a>
                  )}
                </div>
                <p className="text-xs text-muted">O link não aparece de novo. Se perder, gere outro.</p>
              </div>
            )}
            <div>
              <Button onClick={generate} disabled={busy}>
                <Send className="size-4" aria-hidden />
                {busy ? 'Gerando…' : link ? 'Gerar outro convite' : 'Gerar convite'}
              </Button>
            </div>
          </>
        )}
      </div>
    </SectionCard>
  )
}

/** Modo de teste: a nutricionista libera o login da paciente; a senha só aparece no momento em que é gerada. */
function LocalAccessCard({ patient }: { patient: Patient }) {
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
