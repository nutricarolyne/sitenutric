import { KeyRound, Save } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, inputClass } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { useAuth } from '../data/auth'
import { conectado } from '../data/nuvem'
import { profileOf, signature } from '../data/profile'
import { useAppData } from '../data/store'

/** A nutricionista ajusta como o nome dela aparece no painel, nos documentos e para as pacientes. */
export function ProfilePage() {
  const { account } = useAuth()
  const { updateProfile } = useAppData()
  const saved = profileOf(account ?? undefined)
  const [draft, setDraft] = useState({ name: saved.fullName, shortName: saved.shortName, crn: saved.crn ?? '', phone: saved.phone ?? '' })
  if (!account) return null

  // Mostra enquanto digita como vai ficar, com a mesma regra usada nos documentos.
  const preview = profileOf({ ...account, ...draft })
  const changed = JSON.stringify(draft) !== JSON.stringify({ name: saved.fullName, shortName: saved.shortName, crn: saved.crn ?? '', phone: saved.phone ?? '' })
  const set = (key: keyof typeof draft) => (event: { target: { value: string } }) => setDraft({ ...draft, [key]: event.target.value })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!account) return
    updateProfile(account.id, { name: draft.name.trim(), shortName: draft.shortName.trim(), crn: draft.crn.trim(), phone: draft.phone.trim() })
  }

  return (
    <>
      <PageHeader title="Meu perfil" subtitle="Como você aparece no painel, nas dietas impressas e para as suas pacientes." />
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Card className="p-5 md:p-6">
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome completo" className="sm:col-span-2">
              <input name="name" required autoComplete="name" value={draft.name} onChange={set('name')} className={inputClass} />
            </Field>
            <Field label="Como as pacientes te chamam">
              <input name="shortName" required value={draft.shortName} onChange={set('shortName')} placeholder="Ex.: Carol" className={inputClass} />
            </Field>
            <Field label="CRN">
              <input name="crn" value={draft.crn} onChange={set('crn')} placeholder="Ex.: CRN-9 12345" className={inputClass} />
            </Field>
            <Field label="Telefone ou WhatsApp" className="sm:col-span-2">
              <input type="tel" name="phone" autoComplete="tel" value={draft.phone} onChange={set('phone')} placeholder="(00) 00000-0000" className={inputClass} />
            </Field>
            <div className="sm:col-span-2">
              <p className="text-sm font-semibold">E-mail de acesso</p>
              <p className="mt-1 text-sm text-muted">{account.email}. Para trocar, fale com a administração do site.</p>
              {conectado && (
                <Link to="/nova-senha" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                  <KeyRound className="size-4" aria-hidden />
                  Trocar minha senha
                </Link>
              )}
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={!changed}>
                <Save className="size-4" aria-hidden />
                Salvar perfil
              </Button>
            </div>
          </form>
        </Card>

        <Card className="h-fit p-5 md:p-6">
          <h2 className="text-base font-bold tracking-tight">Como fica</h2>
          <dl className="mt-3 grid gap-3 text-sm">
            <div>
              <dt className="text-xs font-semibold text-muted">Assinatura nas dietas e avaliações</dt>
              <dd className="mt-0.5">{signature(preview)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">Botão na área da paciente</dt>
              <dd className="mt-0.5">Falar com a {preview.shortName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">WhatsApp das pacientes</dt>
              <dd className="mt-0.5">{preview.phone ?? 'Sem telefone: usa o contato do site.'}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  )
}
