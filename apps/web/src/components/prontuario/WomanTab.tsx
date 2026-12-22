import { mulherSections } from '@nutri/nucleo/metodologia/prontuario'
import { womanPanel } from '@nutri/nucleo/rules'
import type { Patient } from '@nutri/nucleo/types'
import { Badge } from '../ui/Badge'
import { SectionCard } from '../ui/Card'
import { PainelDoMomento } from './Gestacao'
import { RecordForm } from './RecordForm'
import { severityTone } from './severity'

export function WomanTab({ patient }: { patient: Patient }) {
  const panel = womanPanel(patient.record)

  return (
    <div className="grid gap-5">
      <PainelDoMomento patient={patient} />
      <SectionCard title="Painel da saúde da mulher">
        <ul className="grid gap-2 px-3 md:grid-cols-2 md:px-4">
          {panel.map((row) => (
            <li key={row.area} className="rounded-2xl bg-canvas/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">{row.area}</p>
                <Badge tone={severityTone[row.severity]}>{row.result}</Badge>
              </div>
              <p className="text-xs text-muted">{row.interpretation}</p>
              {row.description ? (
                <dl className="mt-2 grid gap-1 text-sm">
                  <div>
                    <dt className="inline font-semibold">Descrição: </dt>
                    <dd className="inline">{row.description}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Possíveis causas: </dt>
                    <dd className="inline">{row.causes}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Conduta nutricional: </dt>
                    <dd className="inline">{row.conduct}</dd>
                  </div>
                </dl>
              ) : (
                row.severity !== 'none' && <p className="mt-2 text-xs text-warn">Texto de conduta para este resultado ainda não definido.</p>
              )}
            </li>
          ))}
        </ul>
        <p className="px-5 pt-3 text-xs text-muted md:px-6">
          Os resultados representam apoio ao raciocínio clínico nutricional e não constituem diagnóstico médico.
        </p>
      </SectionCard>
      <RecordForm patient={patient} sections={mulherSections} />
    </div>
  )
}
