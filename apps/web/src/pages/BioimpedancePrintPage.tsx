import { imprimir } from '../lib/imprimir'
import { formatShortDate } from '@nutri/nucleo/dates'
import { Printer } from 'lucide-react'
import { useParams } from 'react-router'
import { BioimpedanceResult } from '../components/prontuario/BioimpedanceResult'
import { Button } from '../components/ui/Button'
import { useAuth } from '../data/auth'
import { signature, useProfile } from '../data/profile'
import { useAppData } from '../data/store'

export function BioimpedancePrintPage() {
  const { patientId, measurementId } = useParams()
  const { patients } = useAppData()
  const { account } = useAuth()
  const patient = patients.find((p) => p.id === patientId)
  const measurement = patient?.measurements.find((m) => m.id === measurementId)
  // A nutricionista só abre avaliações das próprias pacientes; a paciente, só as dela.
  const allowed = (account?.role === 'nutricionista' && patient?.ownerId === account.id) || account?.patientId === patientId
  const profile = useProfile(patient?.ownerId)

  if (!patient || !measurement || !allowed) return <p className="p-8">Avaliação não encontrada.</p>

  return (
    <div className="mx-auto min-h-dvh max-w-2xl bg-surface p-6 md:p-10 print:p-0">
      <div className="mb-6 flex justify-end print:hidden">
        <Button onClick={() => imprimir()}>
          <Printer className="size-4" aria-hidden />
          Imprimir ou salvar PDF
        </Button>
      </div>
      <header className="border-b border-line pb-4">
        <h1 className="text-2xl font-bold tracking-tight">Resultado da bioimpedância</h1>
        <p className="mt-1 text-sm font-semibold">{patient.name}</p>
        <p className="text-sm text-muted">Avaliação de {formatShortDate(measurement.date)}</p>
      </header>
      <BioimpedanceResult patient={patient} measurement={measurement} />
      <p className="mt-6 border-t border-line pt-4 text-center text-xs text-muted">
        {signature(profile)}
      </p>
    </div>
  )
}
