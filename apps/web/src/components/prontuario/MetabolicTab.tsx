import { metabolicSystems, symptomKey, symptomNoteKey } from '@nutri/nucleo/metodologia/mapaMetabolico'
import { gridKey, qpcSteps } from '@nutri/nucleo/metodologia/qpc'
import { metabolicSummary } from '@nutri/nucleo/rules'
import type { Patient } from '@nutri/nucleo/types'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useAppData } from '../../data/store'
import { SectionCard } from '../ui/Card'
import { inputClass } from '../ui/Field'

const symptomQuestion = qpcSteps.flatMap((step) => step.questions).find((q) => q.id === 'sintomas')

export function MetabolicTab({ patient }: { patient: Patient }) {
  const { setRecordField } = useAppData()
  const summary = metabolicSummary(patient.record)
  const reported = (symptomQuestion?.rows ?? [])
    .map((row) => ({ row, answer: patient.answers?.[gridKey('sintomas', row)] }))
    .filter(({ answer }) => answer && answer !== 'Nunca tive')

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="grid gap-5 xl:order-2 xl:sticky xl:top-6">
        <SectionCard title="Resumo metabólico" action={<span className="text-sm font-bold">{summary.total} pontos</span>}>
          <p className="px-5 pb-2 text-sm font-semibold md:px-6">{summary.classification}</p>
          <div className="h-72 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={summary.systems} outerRadius="68%">
                <PolarGrid stroke="var(--color-line)" />
                <PolarAngleAxis dataKey="title" tick={{ fill: 'var(--color-muted)', fontSize: 10 }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                <Tooltip formatter={(value) => [`${value} pontos`, 'Pontuação']} />
                <Radar dataKey="score" stroke="var(--color-brand-700)" strokeWidth={2} fill="var(--color-brand-300)" fillOpacity={0.45} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <table className="mt-2 w-full text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th scope="col" className="px-5 pb-2 text-left font-semibold md:px-6">Sistema</th>
                <th scope="col" className="px-2 pb-2 text-right font-semibold">Pontos</th>
                <th scope="col" className="px-5 pb-2 text-left font-semibold md:px-6">Classificação</th>
              </tr>
            </thead>
            <tbody>
              {summary.systems.map((system) => (
                <tr key={system.id} className="border-t border-line">
                  <td className="px-5 py-1.5 md:px-6">{system.title}</td>
                  <td className="px-2 py-1.5 text-right font-semibold tabular-nums">{system.score}</td>
                  <td className="px-5 py-1.5 md:px-6">{system.classification}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>

        {reported.length > 0 && (
          <SectionCard title="Relatado no questionário">
            <ul className="grid gap-1 px-5 pb-2 text-sm md:px-6">
              {reported.map(({ row, answer }) => (
                <li key={row} className="flex justify-between gap-3">
                  <span>{row}</span>
                  <span className="shrink-0 text-muted">{answer}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </div>

      <div className="grid gap-5 xl:order-1">
        {metabolicSystems.map((system) => (
          <SectionCard key={system.id} title={system.title} action={<span className="text-xs font-semibold text-muted">{summary.systems.find((s) => s.id === system.id)?.score} pontos</span>}>
            <ul className="grid gap-2 px-5 pb-2 md:px-6">
              {system.symptoms.map((symptom) => {
                const key = symptomKey(system.id, symptom)
                const value = patient.record[key] ?? ''
                return (
                  <li key={symptom} className="grid items-center gap-1.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-3">
                    <span className="text-sm">{symptom}</span>
                    <div role="radiogroup" aria-label={`${symptom}: pontuação de 0 a 4`} className="flex gap-1">
                      {['0', '1', '2', '3', '4'].map((score) => (
                        <button
                          key={score}
                          type="button"
                          role="radio"
                          aria-checked={value === score}
                          onClick={() => setRecordField(patient.id, key, value === score ? '' : score)}
                          className={`size-8 cursor-pointer rounded-lg text-xs font-bold ring-1 ring-line ring-inset ${value === score ? 'bg-fill text-white' : 'hover:bg-brand-50'}`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                    <input
                      aria-label={`Observação sobre ${symptom}`}
                      placeholder="Observação"
                      value={patient.record[symptomNoteKey(system.id, symptom)] ?? ''}
                      onChange={(e) => setRecordField(patient.id, symptomNoteKey(system.id, symptom), e.target.value)}
                      className={`${inputClass} h-8 text-xs`}
                    />
                  </li>
                )
              })}
            </ul>
          </SectionCard>
        ))}
      </div>
    </div>
  )
}
