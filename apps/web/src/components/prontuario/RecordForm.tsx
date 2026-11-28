import type { RecordField, RecordSection } from '@nutri/nucleo/metodologia/prontuario'
import type { Patient } from '@nutri/nucleo/types'
import { useAppData } from '../../data/store'
import { SectionCard } from '../ui/Card'
import { Field, inputClass, textareaClass } from '../ui/Field'

function Choice({ field, value, options, onChange }: { field: RecordField; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div role="radiogroup" aria-label={field.label} className="flex flex-wrap gap-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          // Clicar de novo limpa a resposta.
          onClick={() => onChange(value === option ? '' : option)}
          className={`h-9 min-w-9 cursor-pointer rounded-lg px-2.5 text-sm font-semibold ring-1 ring-line ring-inset transition-colors ${
            value === option ? 'bg-fill text-white' : 'hover:bg-brand-50'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

export function RecordFields({ patient, field }: { patient: Patient; field: RecordField }) {
  const { setRecordField } = useAppData()
  const value = patient.record[field.key] ?? ''
  const onChange = (next: string) => setRecordField(patient.id, field.key, next)

  if (field.type === 'simNao') {
    return (
      <div>
        <p className="mb-1.5 text-sm font-semibold">{field.label}</p>
        <Choice field={field} value={value} options={['Sim', 'Não']} onChange={onChange} />
      </div>
    )
  }
  if (field.type === 'escala03') {
    return (
      <div>
        <p className="mb-1.5 text-sm font-semibold">{field.label}</p>
        <Choice field={field} value={value} options={['0', '1', '2', '3']} onChange={onChange} />
      </div>
    )
  }
  if (field.options) {
    return (
      <Field label={field.label}>
        <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          <option value="">Não informado</option>
          {field.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
    )
  }
  if (field.type === 'textarea') {
    return (
      <Field label={field.label} className="sm:col-span-2">
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className={`${textareaClass} [field-sizing:content]`} />
      </Field>
    )
  }
  const inputType = field.type === 'data' ? 'date' : field.type === 'numero' ? 'number' : 'text'
  return (
    <Field label={field.label}>
      <input type={inputType} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
    </Field>
  )
}

export function RecordForm({ patient, sections }: { patient: Patient; sections: RecordSection[] }) {
  return (
    <div className="grid gap-5">
      {sections.map((section) => (
        <SectionCard key={section.title} title={section.title}>
          <div className="grid gap-4 px-5 pb-3 sm:grid-cols-2 md:px-6">
            {section.fields.map((field) => (
              <RecordFields key={field.key} patient={patient} field={field} />
            ))}
          </div>
        </SectionCard>
      ))}
    </div>
  )
}
