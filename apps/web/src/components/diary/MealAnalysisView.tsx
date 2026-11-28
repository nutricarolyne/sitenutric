import { confidenceLabels } from '@nutri/nucleo/mealAnalysis'
import { formatNumber } from '@nutri/nucleo/text'
import type { MealAnalysis, Nutrients } from '@nutri/nucleo/types'
import { Badge } from '../ui/Badge'

const columns: { key: keyof Nutrients; label: string; unit: string }[] = [
  { key: 'kcal', label: 'Calorias', unit: 'kcal' },
  { key: 'proteinG', label: 'Proteínas', unit: 'g' },
  { key: 'carbsG', label: 'Carboidratos', unit: 'g' },
  { key: 'fatG', label: 'Gorduras', unit: 'g' },
  { key: 'fiberG', label: 'Fibras', unit: 'g' },
]

const show = (value: number, unit: string) => `${formatNumber(value, unit === 'kcal' ? 0 : 1)} ${unit}`

/** Totais em destaque, usados no resultado e na lista do diário. */
export function NutrientTotals({ totals }: { totals: Nutrients }) {
  return (
    <dl className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {columns.map(({ key, label, unit }) => (
        <div key={key} className="rounded-xl bg-canvas px-3 py-2">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="font-bold tabular-nums">{show(totals[key], unit)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Resultado da IA: itens, totais e o aviso de que é uma estimativa. */
export function MealAnalysisView({ analysis }: { analysis: MealAnalysis }) {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={analysis.confidence === 'alta' ? 'good' : analysis.confidence === 'media' ? 'warn' : 'neutral'}>{confidenceLabels[analysis.confidence]}</Badge>
        <span className="text-xs text-muted">Estimativa por IA a partir da foto</span>
      </div>
      <NutrientTotals totals={analysis.totals} />
      {analysis.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-semibold">Alimento</th>
                {columns.map(({ key, label }) => (
                  <th key={key} scope="col" className="py-2 pr-3 text-right font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {analysis.items.map((item, index) => (
                <tr key={`${item.food}-${index}`} className="border-t border-line">
                  <td className="py-2 pr-3">
                    <span className="font-semibold">{item.food}</span>
                    <span className="block text-xs text-muted">
                      {[item.portion, item.grams ? `${formatNumber(item.grams, 0)} g` : ''].filter(Boolean).join(' · ')}
                    </span>
                  </td>
                  {columns.map(({ key, unit }) => (
                    <td key={key} className="py-2 pr-3 text-right tabular-nums">
                      {show(item[key], unit)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {analysis.notes && <p className="text-sm text-muted">{analysis.notes}</p>}
      <p className="text-xs text-muted">Valores aproximados, estimados pela IA. Servem de apoio e não substituem a avaliação da nutricionista.</p>
    </div>
  )
}
