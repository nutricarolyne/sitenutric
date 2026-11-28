import { ageDifferenceLabel, bioimpedanceResult, VISCERAL_BANDS, type WeightShare } from '@nutri/nucleo/bioimpedance'
import { formatNumber } from '@nutri/nucleo/text'
import type { Measurement, Patient } from '@nutri/nucleo/types'
import { Pencil, Printer } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClass } from '../ui/Button'

const shareColors: Record<WeightShare['id'], string> = {
  muscular: '#0e7a4b',
  residual: '#c47f00',
  osseo: '#6d5bd0',
  adiposo: '#c2410c',
}

const bandColors = ['bg-good', 'bg-warn', 'bg-danger']

function Row({ title, value, unit, children }: { title: string; value?: string; unit?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line py-4 last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-bold">{title}</h3>
        <p className="text-right">
          <span className="block text-3xl leading-none font-bold tracking-tight tabular-nums">{value ?? '—'}</span>
          {value && unit && <span className="mt-1 block text-xs text-muted">{unit}</span>}
        </p>
      </div>
      {children}
    </section>
  )
}

interface BioimpedanceResultProps {
  patient: Patient
  measurement: Measurement
  /** Na impressão, os botões ficam de fora. */
  onEdit?: () => void
}

export function BioimpedanceResult({ patient, measurement, onEdit }: BioimpedanceResultProps) {
  const result = bioimpedanceResult(measurement, patient.birthDate)
  const { visceral, metabolicAge, distribution } = result

  return (
    <div>
      <Row title="Água corporal total" value={result.waterLiters !== undefined ? formatNumber(result.waterLiters) : undefined} unit="litros">
        {result.waterPercent !== undefined && <p className="mt-1 text-xs text-muted">{formatNumber(result.waterPercent)}% do peso corporal</p>}
      </Row>

      <Row title="Gordura visceral" value={visceral ? String(visceral.level) : undefined} unit="nível">
        {visceral && (
          <div className="mt-3">
            <div className="grid grid-cols-3 gap-1">
              {VISCERAL_BANDS.map((band, index) => (
                <div key={band.label} className="text-center">
                  <div className={`h-2 rounded-full ${index === visceral.bandIndex ? bandColors[index] : 'bg-neutral-soft'}`} />
                  <p className={`mt-1.5 text-xs ${index === visceral.bandIndex ? 'font-bold' : 'text-muted'}`}>
                    {index === visceral.bandIndex && <span aria-hidden>▲ </span>}
                    {band.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Row>

      <Row title="Idade metabólica" value={metabolicAge ? String(metabolicAge.age) : undefined} unit="anos">
        {metabolicAge?.realAge !== undefined && (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted">Idade real: {metabolicAge.realAge} anos</p>
            {metabolicAge.difference !== undefined && (
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${metabolicAge.difference > 0 ? 'bg-danger-soft text-danger' : 'bg-good-soft text-good'}`}>
                {ageDifferenceLabel(metabolicAge.difference)}
              </span>
            )}
          </div>
        )}
      </Row>

      <section className="py-4">
        <h3 className="font-bold">Distribuição de peso</h3>
        {distribution ? (
          <>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
              {distribution.map((share) => (
                <div key={share.id}>
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: shareColors[share.id] }} aria-hidden />
                    {share.label}
                  </p>
                  <p className="text-xs text-muted tabular-nums">{formatNumber(share.percent)}%</p>
                  <p className="text-sm font-semibold tabular-nums">{formatNumber(share.kg)} kg</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex h-2.5 gap-0.5" role="img" aria-label={distribution.map((s) => `${s.label}: ${formatNumber(s.percent)}%`).join(', ')}>
              {distribution
                .filter((share) => share.percent > 0)
                .map((share) => (
                  <div key={share.id} className="rounded-full" style={{ width: `${share.percent}%`, backgroundColor: shareColors[share.id] }} />
                ))}
            </div>
            {!result.hasBone && <p className="mt-3 text-xs text-muted">Sem massa óssea informada, esse peso entra em Residual.</p>}
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">Informe peso, % de gordura e % de músculo para ver a distribuição.</p>
        )}
      </section>

      {onEdit && (
        <div className="flex gap-2 print:hidden">
          <button type="button" onClick={onEdit} className={buttonClass('secondary')}>
            <Pencil className="size-4" aria-hidden />
            Editar
          </button>
          <Link to={`/impressao/bioimpedancia/${patient.id}/${measurement.id}`} target="_blank" className={`${buttonClass()} flex-1`}>
            <Printer className="size-4" aria-hidden />
            Imprimir
          </Link>
        </div>
      )}
    </div>
  )
}
