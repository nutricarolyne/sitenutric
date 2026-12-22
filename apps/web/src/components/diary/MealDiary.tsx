import { formatDate } from '@nutri/nucleo/dates'
import { formatNumber } from '@nutri/nucleo/text'
import type { MealLog, Patient } from '@nutri/nucleo/types'
import { isToday, isYesterday, parseISO } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { useAppData } from '../../data/store'
import { useConfirm } from '../ui/ConfirmDialog'
import { RowMenu } from '../ui/RowMenu'
import { useProfile } from '../../data/profile'
import { FeedbackBox, FeedbackView } from './FeedbackBox'
import { MealAnalysisView } from './MealAnalysisView'
import { MealVisual } from './MealVisual'
import { CartaoRegistrar, FolhaEscolher, TelaDaFoto, useNovaRefeicao } from './NovaRefeicao'

/** Diário da paciente: registra a refeição com foto e, se quiser, calcula os nutrientes com IA. */
export function MealDiary({ patient }: { patient: Patient }) {
  const { mealLogs, settings } = useAppData()
  const logs = mealLogs.filter((log) => log.patientId === patient.id)
  const { photo, folhaAberta, telaAberta, aoEscolher, fechar } = useNovaRefeicao()

  return (
    <div className="grid gap-5">
      <CartaoRegistrar aoEscolher={(foto) => void aoEscolher(foto)} />

      <section aria-labelledby="meus-registros">
        <h2 id="meus-registros" className="mb-3 font-bold">Meus registros</h2>
        {logs.length > 0 ? (
          <div className="grid gap-4">
            {porDia(logs).map(([dia, doDia]) => (
              <div key={dia}>
                <p className="mb-2 text-xs font-bold tracking-[0.12em] text-muted uppercase">{nomeDoDia(dia)}</p>
                <ul className="divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line ring-inset">
                  {doDia.map((log) => (
                    <MealLogRow key={log.id} log={log} canDelete onlyTime />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-line px-6 py-10 text-center">
            <p className="font-display text-lg text-brand-900">Seu diário ainda está vazio</p>
            <p className="mt-1 text-sm text-muted">Tire a foto da próxima refeição. Não precisa ser perfeita, só real.</p>
          </div>
        )}
      </section>

      {folhaAberta && !telaAberta && <FolhaEscolher aoEscolher={(foto) => void aoEscolher(foto)} aoFechar={fechar} />}
      {telaAberta && (
        <TelaDaFoto patient={patient} aiEnabled={settings.mealAnalysis} photo={photo} aoEscolher={(foto) => void aoEscolher(foto)} aoFechar={fechar} />
      )}
    </div>
  )
}

/** Registros agrupados pelo dia, do mais novo para o mais antigo (a lista já vem nessa ordem). */
function porDia(logs: MealLog[]) {
  const grupos = new Map<string, MealLog[]>()
  for (const log of logs) {
    // Dia no horário do celular (o createdAt está em UTC).
    const dia = formatDate(log.createdAt, 'yyyy-MM-dd')
    grupos.set(dia, [...(grupos.get(dia) ?? []), log])
  }
  return [...grupos]
}

function nomeDoDia(dia: string) {
  const data = parseISO(dia)
  if (isToday(data)) return 'Hoje'
  if (isYesterday(data)) return 'Ontem'
  return formatDate(data, "EEEE, d 'de' MMMM")
}

/** Uma refeição do diário. A nutricionista vê a mesma linha, sem excluir. */
/** onlyTime: a lista já está agrupada por dia, então mostra só a hora. */
export function MealLogRow({ log, canDelete = false, canReply = false, onlyTime = false }: { log: MealLog; canDelete?: boolean; canReply?: boolean; onlyTime?: boolean }) {
  const { deleteMealLog } = useAppData()
  const profile = useProfile(log.ownerId)
  const confirm = useConfirm()
  const totals = log.analysis?.totals
  return (
    <li className="px-5 py-3.5 md:px-6">
      <div className="flex items-start gap-3">
        <MealVisual log={log} showNote={false} alt={`Foto do ${log.meal.toLowerCase()}`} className="size-16 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{log.meal}</p>
          <p className="text-xs text-muted first-letter:uppercase">{formatDate(log.createdAt, onlyTime ? "'às' HH:mm" : "EEEE, d 'de' MMM 'às' HH:mm")}</p>
          {log.note && <p className="mt-1 text-sm">{log.note}</p>}
          {totals && (
            <p className="mt-1 text-sm text-muted tabular-nums">
              {formatNumber(totals.kcal, 0)} kcal · P {formatNumber(totals.proteinG)} g · C {formatNumber(totals.carbsG)} g · G {formatNumber(totals.fatG)} g
            </p>
          )}
        </div>
        {canDelete && (
          <RowMenu
            label={`Ações do registro de ${log.meal.toLowerCase()}`}
            items={[
              {
                label: 'Excluir registro',
                icon: Trash2,
                danger: true,
                onSelect: () =>
                  void confirm({ title: 'Excluir este registro do diário?', message: 'A foto e a análise saem do diário e a sua nutricionista deixa de ver.', confirmLabel: 'Excluir', danger: true }).then(
                    (ok) => ok && deleteMealLog(log.id),
                  ),
              },
            ]}
          />
        )}
      </div>
      {canReply ? (
        <div className="mt-3 ml-19">
          <FeedbackBox log={log} />
        </div>
      ) : (
        log.feedback && (
          <div className="ml-19">
            <FeedbackView feedback={log.feedback} name={profile.shortName} />
          </div>
        )
      )}
      {log.analysis && (
        <details className="mt-2 ml-19">
          <summary className="cursor-pointer text-sm font-semibold text-brand-700">Ver análise da IA</summary>
          <div className="mt-2">
            <MealAnalysisView analysis={log.analysis} />
          </div>
        </details>
      )}
    </li>
  )
}
