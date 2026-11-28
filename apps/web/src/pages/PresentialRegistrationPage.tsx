import { ageFrom, toDateInput } from '@nutri/nucleo/dates'
import { newId } from '@nutri/nucleo/ids'
import { antropoSections } from '@nutri/nucleo/metodologia/antropometria'
import { bristolTypes, intestinoSections, urineTypes } from '@nutri/nucleo/metodologia/intestino'
import { anamneseSections, inqueritoSections, mulherSections, type RecordField, type RecordSection } from '@nutri/nucleo/metodologia/prontuario'
import { bodyIndexes, bristolInfo, integratedReading, parseNumber, urineInfo, waterGoalLiters, womanPanel } from '@nutri/nucleo/rules'
import { formatNumber } from '@nutri/nucleo/text'
import type { BowelRecord, Measurement, Patient } from '@nutri/nucleo/types'
import { ArrowLeft, ArrowRight, CalendarPlus, Check, ChevronDown, CircleCheck, ClipboardList, Salad, TestTubes } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { AppointmentFormModal } from '../components/appointments/AppointmentFormModal'
import { PatientAccessCard } from '../components/prontuario/PatientAccessCard'
import { RecordFields } from '../components/prontuario/RecordForm'
import { severityTone } from '../components/prontuario/severity'
import { Badge } from '../components/ui/Badge'
import { Button, buttonClass } from '../components/ui/Button'
import { Card, SectionCard } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, inputClass, textareaClass } from '../components/ui/Field'
import { useAppData } from '../data/store'

const steps = [
  'Dados pessoais',
  'Objetivos',
  'Saúde',
  'Medidas',
  'Intestino e hidratação',
  'Saúde da mulher',
  'Alimentação e rotina',
  'Concluir',
]

const IN_PROGRESS = 'cadastro.emAndamento'

const pick = (sections: RecordSection[], titles: string[]) =>
  titles.map((title) => sections.find((section) => section.title === title)).filter((section): section is RecordSection => Boolean(section))

const objectiveFields: RecordField[] = [
  { key: 'cadastro.objetivosSecundarios', label: 'Objetivos secundários', type: 'textarea' },
  { key: 'cadastro.queixa', label: 'Principal queixa e dificuldades hoje', type: 'textarea' },
  { key: 'anamnese.dificuldades', label: 'O que mais limita a mudança de hábitos', type: 'textarea' },
  { key: 'anamnese.ajuda', label: 'Como ela espera que você ajude', type: 'textarea' },
  { key: 'anamnese.motivacao', label: 'Motivação para mudança (0-10)', type: 'numero' },
  { key: 'cadastro.acompanhamentoAnterior', label: 'Já fez acompanhamento nutricional?', type: 'simNao' },
  { key: 'cadastro.dificuldadesAnteriores', label: 'Dificuldades no acompanhamento anterior', type: 'textarea' },
]

/** Bloco recolhível, para as etapas longas não virarem uma página sem fim. */
function Fold({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-3xl bg-surface shadow-card">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-bold tracking-tight md:px-6 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-5 pb-5 md:px-6">{children}</div>
    </details>
  )
}

function SectionFolds({ patient, sections, openFirst = true }: { patient: Patient; sections: RecordSection[]; openFirst?: boolean }) {
  return (
    <>
      {sections.map((section, index) => (
        <Fold key={section.title} title={section.title} open={openFirst && index === 0}>
          <div className="grid gap-4 sm:grid-cols-2">
            {section.fields.map((field) => (
              <RecordFields key={field.key} patient={patient} field={field} />
            ))}
          </div>
        </Fold>
      ))}
    </>
  )
}

function PersonalStep({ patient, onSaved }: { patient?: Patient; onSaved: (patient: Patient) => void }) {
  const { addPatient, updatePatient, setRecordField } = useAppData()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim() || undefined
    const fields = {
      name: text('name') ?? '',
      phone: text('phone'),
      birthDate: text('birthDate'),
      cpf: text('cpf'),
      email: text('email'),
      profession: text('profession'),
      maritalStatus: text('maritalStatus'),
      address: text('address'),
    }
    const firstVisit = text('firstVisit') ?? ''
    const source = text('source') ?? ''

    if (patient) {
      updatePatient(patient.id, fields)
      setRecordField(patient.id, 'cadastro.primeiraConsulta', firstVisit)
      setRecordField(patient.id, 'cadastro.comoConheceu', source)
      onSaved(patient)
    } else {
      const created = addPatient({ ...fields, status: 'ativo', origin: 'presencial' })
      setRecordField(created.id, IN_PROGRESS, '2')
      setRecordField(created.id, 'cadastro.primeiraConsulta', firstVisit)
      setRecordField(created.id, 'cadastro.comoConheceu', source)
      onSaved(created)
    }
  }

  return (
    <form id="etapa-dados" onSubmit={handleSubmit}>
      <SectionCard title="Dados pessoais">
        <div className="grid gap-4 px-5 pb-3 sm:grid-cols-2 md:px-6">
          <Field label="Nome completo" className="sm:col-span-2">
            <input required autoFocus={!patient} name="name" defaultValue={patient?.name} className={inputClass} />
          </Field>
          <Field label="Telefone com DDD">
            <input type="tel" name="phone" defaultValue={patient?.phone} className={inputClass} />
          </Field>
          <Field label="Data de nascimento">
            <input type="date" name="birthDate" defaultValue={patient?.birthDate} className={inputClass} />
          </Field>
          <Field label="CPF">
            <input name="cpf" defaultValue={patient?.cpf} className={inputClass} />
          </Field>
          <Field label="E-mail">
            <input type="email" name="email" defaultValue={patient?.email} className={inputClass} />
          </Field>
          <Field label="Profissão">
            <input name="profession" defaultValue={patient?.profession} className={inputClass} />
          </Field>
          <Field label="Estado civil">
            <select name="maritalStatus" defaultValue={patient?.maritalStatus ?? ''} className={inputClass}>
              <option value="">Não informado</option>
              {['Solteira', 'Casada', 'Divorciada', 'Viúva', 'Outro'].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="Endereço completo com CEP" className="sm:col-span-2">
            <input name="address" defaultValue={patient?.address} className={inputClass} />
          </Field>
          <Field label="Data da primeira consulta">
            <input type="date" name="firstVisit" defaultValue={patient?.record['cadastro.primeiraConsulta'] ?? toDateInput(new Date())} className={inputClass} />
          </Field>
          <Field label="Como conheceu o trabalho">
            <select name="source" defaultValue={patient?.record['cadastro.comoConheceu'] ?? ''} className={inputClass}>
              <option value="">Não informado</option>
              {['Indicação', 'Pesquisa do Google', 'Redes sociais (Instagram, Tiktok, Facebook)', 'Outro'].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
        </div>
      </SectionCard>
    </form>
  )
}

function ObjectivesStep({ patient }: { patient: Patient }) {
  const { updatePatient } = useAppData()
  return (
    <SectionCard title="Objetivos">
      <div className="grid gap-4 px-5 pb-3 sm:grid-cols-2 md:px-6">
        <Field label="Objetivo principal" className="sm:col-span-2">
          <textarea value={patient.goal ?? ''} onChange={(e) => updatePatient(patient.id, { goal: e.target.value })} className={`${textareaClass} [field-sizing:content]`} />
        </Field>
        {objectiveFields.map((field) => (
          <RecordFields key={field.key} patient={patient} field={field} />
        ))}
      </div>
    </SectionCard>
  )
}

const today = () => toDateInput(new Date())
const latestWeight = (patient: Patient) =>
  [...patient.measurements].filter((m) => m.values.peso).sort((a, b) => b.date.localeCompare(a.date))[0]?.values.peso

function MeasuresStep({ patient }: { patient: Patient }) {
  const { updatePatient } = useAppData()
  const measurement = patient.measurements.find((m) => m.date === today())
  const indexes = measurement ? bodyIndexes(measurement) : undefined
  const water = waterGoalLiters(measurement?.values.peso)

  function setValue(key: string, raw: string) {
    const value = parseNumber(raw)
    updatePatient(patient.id, (p) => {
      const existing = p.measurements.find((m) => m.date === today())
      if (existing) {
        return { ...p, measurements: p.measurements.map((m) => (m.id === existing.id ? { ...m, values: { ...m.values, [key]: value } } : m)) }
      }
      const created: Measurement = { id: newId('m'), date: today(), values: { [key]: value } }
      return { ...p, measurements: [...p.measurements, created] }
    })
  }

  const results = [
    { label: 'IMC', value: indexes?.imc !== undefined ? formatNumber(indexes.imc) : '—' },
    { label: 'RCQ', value: indexes?.rcq !== undefined ? formatNumber(indexes.rcq, 2) : '—' },
    { label: 'Cintura/altura', value: indexes?.rce !== undefined ? formatNumber(indexes.rce, 2) : '—' },
    { label: 'Água desejada', value: water !== undefined ? `${formatNumber(water, 2)} L` : '—' },
  ]

  return (
    <div className="grid gap-4">
      <Card className="grid grid-cols-2 gap-4 p-5 md:grid-cols-4 md:p-6" >
        {results.map(({ label, value }) => (
          <div key={label}>
            <p className="text-xs font-semibold text-muted">{label}</p>
            <p className="text-2xl font-bold tracking-tight tabular-nums">{value}</p>
          </div>
        ))}
      </Card>
      {antropoSections.map((section, index) => (
        <Fold key={section.title} title={section.title} open={index === 0}>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {section.fields.map((field) => (
              <Field key={field.key} label={field.label}>
                <input
                  inputMode="decimal"
                  defaultValue={measurement?.values[field.key] !== undefined ? String(measurement.values[field.key]).replace('.', ',') : ''}
                  onChange={(e) => setValue(field.key, e.target.value)}
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
        </Fold>
      ))}
    </div>
  )
}

function ReadingCard({ title, info }: { title: string; info?: (typeof bristolInfo)[number] }) {
  if (!info) return null
  return (
    <div className="rounded-2xl bg-canvas/70 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-bold">{title}</p>
        <Badge tone={severityTone[info.severity]}>{info.result}</Badge>
      </div>
      <p className="mt-1.5">{info.description}</p>
      <p className="mt-1 text-muted">
        <span className="font-semibold">Possíveis causas: </span>
        {info.causes}
      </p>
      <p className="mt-1 text-muted">
        <span className="font-semibold">Conduta nutricional: </span>
        {info.conduct}
      </p>
    </div>
  )
}

function BowelStep({ patient }: { patient: Patient }) {
  const { updatePatient } = useAppData()
  const record = patient.bowel.find((r) => r.date === today())
  const weight = record?.weightKg ?? latestWeight(patient)
  const water = waterGoalLiters(weight)
  const reading = integratedReading(record?.bristol, record?.urine)

  function change(patch: Partial<BowelRecord>) {
    updatePatient(patient.id, (p) => {
      const existing = p.bowel.find((r) => r.date === today())
      if (existing) return { ...p, bowel: p.bowel.map((r) => (r.id === existing.id ? { ...r, ...patch } : r)) }
      return { ...p, bowel: [...p.bowel, { id: newId('i'), date: today(), weightKg: latestWeight(p), ...patch }] }
    })
  }

  return (
    <div className="grid gap-4">
      <SectionCard title="Tipo de fezes (escala de Bristol)">
        <div role="radiogroup" aria-label="Tipo de fezes" className="grid grid-cols-2 gap-2 px-4 pb-3 sm:grid-cols-4 lg:grid-cols-7 md:px-5">
          {bristolTypes.map(({ type, image }) => {
            const selected = record?.bristol === type
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => change({ bristol: selected ? undefined : type })}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl p-2 text-center transition-colors ring-inset ${
                  selected ? 'bg-brand-50 ring-2 ring-brand-700' : 'ring-1 ring-line hover:bg-canvas'
                }`}
              >
                <img src={image} alt="" className="size-16 object-contain" />
                <span className="text-sm font-bold">Tipo {type}</span>
                <span className="text-[11px] leading-tight text-muted">{bristolInfo[type].result}</span>
              </button>
            )
          })}
        </div>
        <div className="px-4 pb-1 md:px-5">
          <ReadingCard title="Intestino" info={record?.bristol ? bristolInfo[record.bristol] : undefined} />
        </div>
      </SectionCard>

      <SectionCard title="Cor da urina">
        <div role="radiogroup" aria-label="Cor da urina" className="grid grid-cols-2 gap-2 px-4 pb-3 sm:grid-cols-4 lg:grid-cols-7 md:px-5">
          {urineTypes.map(({ type, color }) => {
            const selected = record?.urine === type
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => change({ urine: selected ? undefined : type })}
                className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-2 text-center transition-colors ring-inset ${
                  selected ? 'bg-brand-50 ring-2 ring-brand-700' : 'ring-1 ring-line hover:bg-canvas'
                }`}
              >
                <span className="h-12 w-full rounded-xl ring-1 ring-black/10 ring-inset" style={{ backgroundColor: color }} />
                <span className="text-sm font-bold">Tipo {type}</span>
                <span className="text-[11px] leading-tight text-muted">{urineInfo[type].description.replace('Urina ', '')}</span>
              </button>
            )
          })}
        </div>
        <div className="px-4 pb-1 md:px-5">
          <ReadingCard title="Hidratação" info={record?.urine ? urineInfo[record.urine] : undefined} />
        </div>
      </SectionCard>

      {(reading || water !== undefined) && (
        <Card className="flex flex-wrap gap-x-8 gap-y-3 p-5 md:p-6">
          {water !== undefined && (
            <div>
              <p className="text-xs font-semibold text-muted">Água desejada (35 ml por kg)</p>
              <p className="text-2xl font-bold tracking-tight tabular-nums">{formatNumber(water, 2)} L</p>
            </div>
          )}
          {reading && (
            <div>
              <p className="text-xs font-semibold text-muted">Interpretação integrada</p>
              <p className="mt-1 font-bold">{reading}</p>
            </div>
          )}
        </Card>
      )}

      <SectionFolds patient={patient} sections={intestinoSections} />
    </div>
  )
}

function WomanStep({ patient }: { patient: Patient }) {
  const panel = womanPanel(patient.record).filter((row) => row.severity !== 'none')
  return (
    <div className="grid gap-4">
      {panel.length > 0 && (
        <Card className="flex flex-wrap gap-x-5 gap-y-2 p-4 md:px-6">
          {panel.map((row) => (
            <p key={row.area} className="flex items-center gap-2 text-sm font-semibold">
              {row.area}
              <Badge tone={severityTone[row.severity]}>{row.result}</Badge>
            </p>
          ))}
        </Card>
      )}
      <SectionFolds patient={patient} sections={mulherSections} />
    </div>
  )
}

function RoutineStep({ patient }: { patient: Patient }) {
  const sections = [
    ...pick(inqueritoSections, ['Preferências alimentares']),
    ...pick(anamneseSections, ['Hábitos alimentares', 'Atividade física', 'Sono']),
    ...pick(inqueritoSections, ['Frequência alimentar', 'Recordatório de 24 horas']),
    ...pick(anamneseSections, ['Comportamento alimentar']),
  ]
  return <SectionFolds patient={patient} sections={sections} />
}

function FinishStep({ patient, onSchedule }: { patient: Patient; onSchedule: () => void }) {
  const { updatePatient } = useAppData()
  const navigate = useNavigate()
  const measurement = [...patient.measurements].sort((a, b) => b.date.localeCompare(a.date))[0]
  const indexes = measurement ? bodyIndexes(measurement) : undefined
  const bowel = [...patient.bowel].sort((a, b) => b.date.localeCompare(a.date))[0]
  const panel = womanPanel(patient.record).filter((row) => row.severity !== 'none')

  const facts = [
    { label: 'Idade', value: patient.birthDate && `${ageFrom(patient.birthDate)} anos` },
    { label: 'Objetivo', value: patient.goal },
    { label: 'Patologias', value: patient.record['anamnese.patologias'] },
    { label: 'Medicamentos', value: patient.record['anamnese.medicamentos'] },
    { label: 'Alergias', value: patient.record['anamnese.alergias'] },
    { label: 'Intolerâncias', value: patient.record['anamnese.intolerancias'] },
    { label: 'Peso', value: measurement?.values.peso && `${formatNumber(measurement.values.peso)} kg` },
    { label: 'IMC', value: indexes?.imc !== undefined ? formatNumber(indexes.imc) : undefined },
  ].filter((fact) => fact.value)

  const nextLinks = [
    { to: `/pacientes/${patient.id}?aba=mapa`, label: 'Mapa metabólico', icon: ClipboardList },
    { to: `/pacientes/${patient.id}?aba=exames`, label: 'Exames', icon: TestTubes },
    { to: `/pacientes/${patient.id}?aba=plano`, label: 'Plano alimentar', icon: Salad },
  ]

  function finish() {
    updatePatient(patient.id, (p) => {
      const { [IN_PROGRESS]: _done, ...record } = p.record
      return { ...p, record }
    })
    navigate(`/pacientes/${patient.id}`)
  }

  return (
    <div className="grid gap-4">
      <SectionCard title={`Resumo de ${patient.name}`}>
        <dl className="grid gap-x-5 gap-y-3 px-5 pb-3 text-sm sm:grid-cols-2 md:px-6">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs font-semibold text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2 px-5 pb-2 md:px-6">
          {bowel?.bristol && <Badge tone={severityTone[bristolInfo[bowel.bristol].severity]}>Intestino: {bristolInfo[bowel.bristol].result}</Badge>}
          {bowel?.urine && <Badge tone={severityTone[urineInfo[bowel.urine].severity]}>Urina: {urineInfo[bowel.urine].result}</Badge>}
          {panel.map((row) => (
            <Badge key={row.area} tone={severityTone[row.severity]}>
              {row.area}: {row.result}
            </Badge>
          ))}
        </div>
        <p className="px-5 pt-2 text-xs text-muted md:px-6">Os resultados representam apoio ao raciocínio clínico nutricional e não constituem diagnóstico médico.</p>
      </SectionCard>

      <PatientAccessCard patient={patient} />

      <SectionCard title="Depois do cadastro">
        <div className="grid gap-2 px-4 pb-1 sm:grid-cols-2 lg:grid-cols-4 md:px-5">
          {nextLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-2.5 rounded-2xl p-3.5 text-sm font-bold ring-1 ring-line ring-inset hover:bg-brand-50">
              <Icon className="size-5 text-brand-700" aria-hidden />
              {label}
            </Link>
          ))}
          <button type="button" onClick={onSchedule} className="flex cursor-pointer items-center gap-2.5 rounded-2xl p-3.5 text-sm font-bold ring-1 ring-line ring-inset hover:bg-brand-50">
            <CalendarPlus className="size-5 text-brand-700" aria-hidden />
            Agendar retorno
          </button>
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <Button onClick={finish}>
          <CircleCheck className="size-4" aria-hidden />
          Concluir cadastro
        </Button>
      </div>
    </div>
  )
}

export function PresentialRegistrationPage() {
  const { id } = useParams()
  const { patients, setRecordField } = useAppData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [appointmentOpen, setAppointmentOpen] = useState(false)

  const patient = patients.find((p) => p.id === id)

  // Sem paciente criada, só a primeira etapa existe.
  const requested = Number(searchParams.get('etapa')) || 1
  const step = patient ? Math.min(Math.max(requested, 1), steps.length) : 1

  // Guarda a etapa atual para o botão "Continuar cadastro" voltar ao ponto certo.
  const patientId = patient?.id
  const inProgress = patient?.record[IN_PROGRESS]
  useEffect(() => {
    if (patientId && inProgress && inProgress !== String(step)) setRecordField(patientId, IN_PROGRESS, String(step))
    // setRecordField muda a cada alteração dos dados; só a etapa deve disparar este efeito.
  }, [patientId, inProgress, step])

  if (id && !patient) {
    return (
      <Card>
        <EmptyState title="Paciente não encontrada" />
      </Card>
    )
  }

  const goTo = (target: Patient, next: number) => {
    navigate(`/pacientes/${target.id}/cadastro?etapa=${next}`, { replace: true })
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <Link to={patient ? `/pacientes/${patient.id}` : '/pacientes'} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        {patient ? patient.name : 'Pacientes'}
      </Link>

      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight md:text-[2rem]">Cadastro presencial</h1>
        <p className="mt-1 text-sm text-muted">
          {patient ? 'Tudo é salvo enquanto você digita. Pode parar e continuar depois.' : 'Só o nome é obrigatório. O resto pode ser completado na consulta.'}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Etapas do cadastro" className="min-w-0 lg:sticky lg:top-6">
          <ol className="flex gap-1 overflow-x-auto pb-1 lg:flex-col [scrollbar-width:none]">
            {steps.map((label, index) => {
              const number = index + 1
              const current = number === step
              const done = number < step
              const content = (
                <>
                  <span
                    className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      current ? 'bg-fill text-lime' : done ? 'bg-brand-100 text-brand-900' : 'bg-neutral-soft text-muted'
                    }`}
                  >
                    {done ? <Check className="size-3.5" aria-hidden /> : number}
                  </span>
                  <span className={`whitespace-nowrap ${current ? 'font-bold' : 'font-medium text-muted'}`}>{label}</span>
                </>
              )
              return (
                <li key={label}>
                  {patient ? (
                    <Link
                      to={`/pacientes/${patient.id}/cadastro?etapa=${number}`}
                      replace
                      aria-current={current ? 'step' : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm hover:bg-surface ${current ? 'bg-surface shadow-card' : ''}`}
                    >
                      {content}
                    </Link>
                  ) : (
                    <span aria-current={current ? 'step' : undefined} className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm ${current ? 'bg-surface shadow-card' : ''}`}>
                      {content}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>

        <div className="grid min-w-0 gap-4">
          {step === 1 && <PersonalStep key={patient?.id ?? 'nova'} patient={patient} onSaved={(saved) => goTo(saved, 2)} />}
          {patient && step === 2 && <ObjectivesStep patient={patient} />}
          {patient && step === 3 && <SectionFolds patient={patient} sections={pick(anamneseSections, ['Histórico de saúde', 'Estilo de vida'])} />}
          {patient && step === 4 && <MeasuresStep patient={patient} />}
          {patient && step === 5 && <BowelStep patient={patient} />}
          {patient && step === 6 && <WomanStep patient={patient} />}
          {patient && step === 7 && <RoutineStep patient={patient} />}
          {patient && step === 8 && <FinishStep patient={patient} onSchedule={() => setAppointmentOpen(true)} />}

          {step < steps.length && (
            <div className="flex justify-between gap-2">
              {step > 1 && patient ? (
                <Button variant="secondary" onClick={() => goTo(patient, step - 1)}>
                  <ArrowLeft className="size-4" aria-hidden />
                  Voltar
                </Button>
              ) : (
                <Link to="/pacientes" className={buttonClass('secondary')}>
                  Cancelar
                </Link>
              )}
              {step === 1 ? (
                <Button type="submit" form="etapa-dados">
                  Salvar e continuar
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              ) : (
                patient && (
                  <Button onClick={() => goTo(patient, step + 1)}>
                    Continuar
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {patient && <AppointmentFormModal open={appointmentOpen} onClose={() => setAppointmentOpen(false)} defaultPatientId={patient.id} />}
    </>
  )
}
