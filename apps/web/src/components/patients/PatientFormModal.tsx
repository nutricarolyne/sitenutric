import type { Patient, PatientStatus } from '@nutri/nucleo/types'
import type { FormEvent } from 'react'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { Field, inputClass, textareaClass } from '../ui/Field'
import { Modal } from '../ui/Modal'

interface PatientFormModalProps {
  open: boolean
  onClose: () => void
  patient: Patient
}

export function PatientFormModal({ open, onClose, patient }: PatientFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Editar cadastro">
      <PatientForm onClose={onClose} patient={patient} />
    </Modal>
  )
}

function PatientForm({ onClose, patient }: Omit<PatientFormModalProps, 'open'>) {
  const { updatePatient } = useAppData()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim() || undefined
    const height = text('heightCm')

    updatePatient(patient.id, {
      name: text('name') ?? '',
      birthDate: text('birthDate'),
      cpf: text('cpf'),
      phone: text('phone'),
      email: text('email'),
      address: text('address'),
      maritalStatus: text('maritalStatus'),
      profession: text('profession'),
      heightCm: height ? Number(height) : undefined,
      goal: text('goal'),
      notes: text('notes'),
      status: (text('status') as PatientStatus | undefined) ?? patient.status,
    })
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
      <Field label="Nome completo" className="col-span-2">
        <input required name="name" defaultValue={patient.name} className={inputClass} />
      </Field>
      <Field label="Telefone com DDD">
        <input type="tel" name="phone" defaultValue={patient.phone} className={inputClass} />
      </Field>
      <Field label="Data de nascimento">
        <input type="date" name="birthDate" defaultValue={patient.birthDate} className={inputClass} />
      </Field>
      <Field label="CPF">
        <input name="cpf" defaultValue={patient.cpf} className={inputClass} />
      </Field>
      <Field label="E-mail">
        <input type="email" name="email" defaultValue={patient.email} className={inputClass} />
      </Field>
      <Field label="Profissão">
        <input name="profession" defaultValue={patient.profession} className={inputClass} />
      </Field>
      <Field label="Estado civil">
        <input name="maritalStatus" defaultValue={patient.maritalStatus} className={inputClass} />
      </Field>
      <Field label="Endereço" className="col-span-2">
        <input name="address" defaultValue={patient.address} className={inputClass} />
      </Field>
      <Field label="Objetivo principal">
        <input name="goal" defaultValue={patient.goal} className={inputClass} />
      </Field>
      <Field label="Altura (cm)">
        <input type="number" name="heightCm" min={50} max={250} defaultValue={patient.heightCm} className={inputClass} />
      </Field>
      <Field label="Observações" className="col-span-2">
        <textarea name="notes" defaultValue={patient.notes} className={textareaClass} />
      </Field>
      {patient.status !== 'pre-cadastro' && (
        <Field label="Situação" className="col-span-2">
          <select name="status" defaultValue={patient.status} className={inputClass}>
            <option value="ativo">Ativa</option>
            <option value="inativo">Inativa</option>
          </select>
        </Field>
      )}
      <div className="col-span-2 mt-1 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Voltar
        </Button>
        <Button type="submit">Salvar</Button>
      </div>
    </form>
  )
}
