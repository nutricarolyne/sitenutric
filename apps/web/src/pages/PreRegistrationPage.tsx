import { gridKey, otherKey, qpcSteps, qpcWelcome, type QpcQuestion } from '@nutri/nucleo/metodologia/qpc'
import { CircleCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { inputClass, textareaClass } from '../components/ui/Field'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { useProfile } from '../data/profile'
import { useAppData } from '../data/store'
import { asset } from '../lib/asset'

type Answers = Record<string, string>

function isAnswered(question: QpcQuestion, answers: Answers) {
  if (question.type === 'grid') return (question.rows ?? []).every((row) => answers[gridKey(question.id, row)])
  return Boolean(answers[question.id]?.trim() || answers[otherKey(question.id)]?.trim())
}

export function PreRegistrationPage() {
  const { submitPreRegistration } = useAppData()
  // O pré-cadastro vai para a nutricionista padrão do site.
  const profile = useProfile()
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<Answers>({})
  const [missing, setMissing] = useState<string[]>([])
  const [consent, setConsent] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (key: string, value: string) => setAnswers((current) => ({ ...current, [key]: value }))

  function goTo(next: number) {
    setStep(next)
    setMissing([])
    window.scrollTo({ top: 0 })
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const current = qpcSteps[step]
    const unanswered = current.questions.filter((q) => q.required && !isAnswered(q, answers)).map((q) => q.id)
    if (unanswered.length > 0) {
      setMissing(unanswered)
      document.getElementById(`pergunta-${unanswered[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (step < qpcSteps.length - 1) {
      goTo(step + 1)
      return
    }
    if (!consent) return
    if (!(await submitPreRegistration(answers))) return
    setSent(true)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 py-6 md:py-10">
      <header className="relative mb-6 flex items-center gap-2.5 pr-12 font-bold">
        <ThemeToggle className="absolute top-0 right-0" />
        <img src={asset('/marca/logo.png')} alt="" className="h-9 w-auto" />
        <span className="font-display text-xl font-medium text-brand-900">
          {profile.fullName}
          <span className="block text-xs font-medium text-muted">{['Nutricionista', profile.crn].filter(Boolean).join(' · ')}</span>
        </span>
      </header>

      {sent ? (
        <Card className="p-6 text-center md:p-8">
          <CircleCheck className="mx-auto size-10 text-good" aria-hidden />
          <h1 className="mt-3 text-2xl font-bold tracking-tight">Recebi suas respostas!</h1>
          <p className="mt-2 text-sm text-muted">Vou analisar tudo com muito cuidado antes do nosso encontro. Obrigada pela sua confiança.</p>
        </Card>
      ) : step === -1 ? (
        <Card className="p-6 md:p-8">
          <h1 className="text-2xl font-bold tracking-tight">Questionário pré-consulta</h1>
          <div className="mt-4 grid gap-3 text-sm leading-relaxed">
            {qpcWelcome.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-4 text-sm font-semibold">
            {profile.fullName}
            <span className="block font-normal text-muted">{['Nutricionista clínica', profile.crn].filter(Boolean).join(' · ')}</span>
          </p>
          <Button className="mt-6" onClick={() => goTo(0)}>
            Começar
          </Button>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <p className="mb-2 text-xs font-semibold text-muted">
            Etapa {step + 1} de {qpcSteps.length}
          </p>
          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-neutral-soft" aria-hidden>
            <div className="h-full rounded-full bg-brand-700" style={{ width: `${((step + 1) / qpcSteps.length) * 100}%` }} />
          </div>

          <Card className="p-5 md:p-7">
            <h1 className="text-xl font-bold tracking-tight">{qpcSteps[step].title}</h1>
            {qpcSteps[step].description && <p className="mt-1 text-sm text-muted">{qpcSteps[step].description}</p>}

            <div className="mt-5 grid gap-6">
              {qpcSteps[step].questions.map((question) => (
                <Question
                  key={question.id}
                  question={question}
                  answers={answers}
                  set={set}
                  invalid={missing.includes(question.id)}
                />
              ))}
            </div>

            {step === qpcSteps.length - 1 && (
              <label className="mt-6 flex items-start gap-2.5 rounded-xl bg-canvas p-3 text-sm">
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4" />
                <span>Autorizo o uso dos meus dados, inclusive de saúde, para o meu acompanhamento nutricional.</span>
              </label>
            )}
          </Card>

          {missing.length > 0 && (
            <p role="alert" className="mt-3 text-sm font-semibold text-danger">
              Faltou responder {missing.length === 1 ? '1 pergunta obrigatória' : `${missing.length} perguntas obrigatórias`}.
            </p>
          )}

          <div className="mt-4 flex justify-between gap-2">
            <Button variant="secondary" onClick={() => goTo(step - 1)}>
              Voltar
            </Button>
            <Button type="submit" disabled={step === qpcSteps.length - 1 && !consent}>
              {step === qpcSteps.length - 1 ? 'Enviar respostas' : 'Continuar'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

function Question({
  question,
  answers,
  set,
  invalid,
}: {
  question: QpcQuestion
  answers: Answers
  set: (key: string, value: string) => void
  invalid: boolean
}) {
  const { id, label, type, required, options = [], rows = [], columns = [], other, image } = question
  const value = answers[id] ?? ''
  const selected = value ? value.split(', ') : []

  function toggle(option: string) {
    const next = selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]
    set(id, next.join(', '))
  }

  return (
    <fieldset id={`pergunta-${id}`} className={invalid ? 'rounded-xl ring-2 ring-danger ring-offset-4 ring-offset-surface' : ''}>
      <legend className="mb-2 text-sm font-semibold">
        {label}
        {required && (
          <span className="text-danger" aria-label="obrigatória">
            {' '}
            *
          </span>
        )}
      </legend>

      {image && <img src={image} alt="" className="mb-3 max-h-40 w-full object-contain" />}

      {(type === 'text' || type === 'email' || type === 'tel' || type === 'date') && (
        <input aria-label={label} type={type} value={value} onChange={(e) => set(id, e.target.value)} className={inputClass} />
      )}
      {type === 'textarea' && <textarea aria-label={label} value={value} onChange={(e) => set(id, e.target.value)} className={textareaClass} />}

      {type === 'radio' && (
        <div className="grid gap-1.5">
          {options.map((option) => (
            <label key={option} className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-sm hover:bg-canvas">
              <input type="radio" name={id} checked={value === option} onChange={() => set(id, option)} className="mt-0.5 size-4" />
              {option}
            </label>
          ))}
        </div>
      )}

      {type === 'checks' && (
        <div className="grid gap-1.5">
          {options.map((option) => (
            <label key={option} className="flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1 text-sm hover:bg-canvas">
              <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} className="mt-0.5 size-4" />
              {option}
            </label>
          ))}
        </div>
      )}

      {other && (
        <input
          aria-label={`${label}: outro`}
          placeholder="Outro"
          value={answers[otherKey(id)] ?? ''}
          onChange={(e) => set(otherKey(id), e.target.value)}
          className={`${inputClass} mt-2`}
        />
      )}

      {type === 'scale10' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">Ruim</span>
          {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((score) => (
            <label key={score} className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold ring-1 ring-line ring-inset ${value === score ? 'bg-fill text-white' : 'hover:bg-canvas'}`}>
              <input type="radio" name={id} className="sr-only" checked={value === score} onChange={() => set(id, score)} />
              {score}
            </label>
          ))}
          <span className="text-xs text-muted">Excelente</span>
        </div>
      )}

      {type === 'grid' && (
        <div className="grid gap-3">
          {rows.map((row) => (
            <div key={row} role="radiogroup" aria-label={row}>
              <p className="mb-1 text-sm">{row}</p>
              <div className="flex flex-wrap gap-1.5">
                {columns.map((column) => {
                  const key = gridKey(id, row)
                  const checked = answers[key] === column
                  return (
                    <label key={column} className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-line ring-inset ${checked ? 'bg-fill text-white' : 'hover:bg-canvas'}`}>
                      <input type="radio" name={key} className="sr-only" checked={checked} onChange={() => set(key, column)} />
                      {column}
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </fieldset>
  )
}
