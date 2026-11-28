import type { Patient } from '@nutri/nucleo/types'
import { useAppData } from '../../data/store'
import { MealLogRow } from '../diary/MealDiary'
import { SectionCard } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'

/** O que a paciente registrou no diário pela área dela, com as estimativas da IA. Só leitura. */
export function DiaryTab({ patient }: { patient: Patient }) {
  const { mealLogs } = useAppData()
  const logs = mealLogs.filter((log) => log.patientId === patient.id)
  return (
    <SectionCard title="Diário alimentar">
      <p className="px-5 pb-2 text-sm text-muted md:px-6">Registros feitos pela paciente. Os nutrientes são estimativas da IA a partir da foto. O seu retorno aparece no diário dela.</p>
      {logs.length > 0 ? (
        <ul className="divide-y divide-line">
          {logs.map((log) => (
            <MealLogRow key={log.id} log={log} canReply />
          ))}
        </ul>
      ) : (
        <EmptyState title="Nenhum registro ainda">Quando a paciente registrar refeições na área dela, elas aparecem aqui.</EmptyState>
      )}
    </SectionCard>
  )
}
