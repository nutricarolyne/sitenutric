import { formatShortDate } from '@nutri/nucleo/dates'
import { formatNumber } from '@nutri/nucleo/text'
import type { Patient } from '@nutri/nucleo/types'
import { EvolutionChart } from '../patients/EvolutionChart'
import { SectionCard } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

/** Medidas com gráfico de evolução (também usadas na área da paciente). */
export const series = [
  { key: 'peso', title: 'Evolução do peso', unit: 'kg' },
  { key: 'gordura', title: 'Evolução do % de gordura', unit: '%' },
  { key: 'musculo', title: 'Evolução do % de massa magra', unit: '%' },
]

export function EvolutionTab({ patient }: { patient: Patient }) {
  const rows = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))

  if (rows.length === 0) {
    return (
      <SectionCard title="Evolução">
        <EmptyState title="Registre uma avaliação em Antropometria para ver a evolução" />
      </SectionCard>
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-2">
        {series.map(({ key, title, unit }) => (
          <SectionCard key={key} title={title}>
            <EvolutionChart measurements={patient.measurements} valueKey={key} unit={unit} />
          </SectionCard>
        ))}
      </div>
      <SectionCard title="Valores">
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs whitespace-nowrap text-muted">
              <tr>
                <th scope="col" className="px-5 pb-2 text-left font-semibold md:px-6">Data</th>
                <th scope="col" className="px-4 pb-2 text-right font-semibold">Peso</th>
                <th scope="col" className="px-4 pb-2 text-right font-semibold">% Gordura</th>
                <th scope="col" className="px-5 pb-2 text-right font-semibold md:px-6">% Massa magra</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className="border-t border-line">
                  <td className="px-5 py-2 md:px-6">{formatShortDate(m.date)}</td>
                  <td className="px-4 py-2 text-right whitespace-nowrap">{m.values.peso ? `${formatNumber(m.values.peso)} kg` : '—'}</td>
                  <td className="px-4 py-2 text-right">{m.values.gordura ? `${formatNumber(m.values.gordura)}%` : '—'}</td>
                  <td className="px-5 py-2 text-right md:px-6">{m.values.musculo ? `${formatNumber(m.values.musculo)}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
