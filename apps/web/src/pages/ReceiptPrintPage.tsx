import { imprimir } from '../lib/imprimir'
import { formatLongDate, formatShortDate } from '@nutri/nucleo/dates'
import { Printer } from 'lucide-react'
import { useParams } from 'react-router'
import { methodLabels, money } from '../components/financeiro/Finance'
import { Button } from '../components/ui/Button'
import { contact } from '../config/site'
import { useAuth } from '../data/auth'
import { signature, useProfile } from '../data/profile'
import { useAppData } from '../data/store'
import { asset } from '../lib/asset'

/** Recibo de um pagamento registrado pela nutricionista. A paciente imprime só os dela. */
export function ReceiptPrintPage() {
  const { entryId } = useParams()
  const { entries, patients } = useAppData()
  const { account } = useAuth()
  const profile = useProfile()
  const entry = entries.find((e) => e.id === entryId)
  const patient = patients.find((p) => p.id === entry?.patientId)
  const allowed = entry?.paidAt && (account?.role === 'nutricionista' || (entry.patientId && entry.patientId === account?.patientId))
  if (!entry || !allowed) return <p className="p-8">Recibo não encontrado.</p>

  return (
    <div className="mx-auto max-w-2xl bg-white p-10 text-[#33262a] print:p-0">
      <div className="mb-6 flex justify-end print:hidden">
        <Button onClick={() => imprimir()}>
          <Printer className="size-4" aria-hidden />
          Imprimir ou salvar PDF
        </Button>
      </div>
      <div className="flex items-center gap-4 border-b border-[#ecdfd6] pb-5">
        <img src={asset('/marca/logo.png')} alt="" className="h-14 w-auto" />
        <div>
          <p className="font-display text-2xl text-[#6f3340]">{profile.fullName}</p>
          <p className="text-sm">Nutricionista{profile.crn ? ` · ${profile.crn}` : ''} · {contact.email}</p>
        </div>
      </div>
      <h1 className="mt-8 text-center font-display text-3xl text-[#6f3340]">Recibo</h1>
      <p className="mt-2 text-center text-3xl font-bold">{money(entry.amountCents)}</p>
      <p className="mt-8 leading-relaxed">
        Recebi de <strong>{patient?.name.replace(/\s*\(demo\)\s*/i, '') ?? '________________'}</strong>
        {patient?.cpf ? `, CPF ${patient.cpf},` : ''} a importância de <strong>{money(entry.amountCents)}</strong>, referente a <strong>{entry.description}</strong>
        {entry.installment ? ` (parcela ${entry.installment})` : ''}, paga em {formatShortDate(entry.paidAt!)}
        {entry.method ? ` por ${methodLabels[entry.method].toLowerCase()}` : ''}.
      </p>
      <p className="mt-10 text-right first-letter:uppercase">{formatLongDate(new Date())}</p>
      <div className="mt-16 text-center">
        <div className="mx-auto w-72 border-t border-[#33262a] pt-2">{signature(profile)}</div>
      </div>
    </div>
  )
}
