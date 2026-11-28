import { gridKey, otherKey, qpcSteps } from '@nutri/nucleo/metodologia/qpc'
import type { Patient } from '@nutri/nucleo/types'
import { SectionCard } from '../ui/Card'

/** Respostas originais do questionário, somente para leitura. */
export function AnswersTab({ patient }: { patient: Patient }) {
  const answers = patient.answers ?? {}

  return (
    <div className="grid gap-5">
      {qpcSteps.map((step) => (
        <SectionCard key={step.title} title={step.title}>
          <dl className="grid gap-3 px-5 pb-3 text-sm md:px-6">
            {step.questions.flatMap((question) =>
              question.type === 'grid'
                ? (question.rows ?? [])
                    .filter((row) => answers[gridKey(question.id, row)])
                    .map((row) => (
                      <div key={`${question.id}-${row}`}>
                        <dt className="text-xs font-semibold text-muted">{row}</dt>
                        <dd>{answers[gridKey(question.id, row)]}</dd>
                      </div>
                    ))
                : [
                    <div key={question.id}>
                      <dt className="text-xs font-semibold text-muted">{question.label}</dt>
                      <dd className="whitespace-pre-line">
                        {[answers[question.id], answers[otherKey(question.id)]].filter(Boolean).join(', ') || '—'}
                      </dd>
                    </div>,
                  ],
            )}
          </dl>
        </SectionCard>
      ))}
    </div>
  )
}
