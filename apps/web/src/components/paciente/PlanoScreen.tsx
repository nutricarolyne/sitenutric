import { formatDate, formatShortDate } from '@nutri/nucleo/dates'
import { dayKey, logsOf } from '@nutri/nucleo/paciente'
import type { PlanSection } from '@nutri/nucleo/types'
import { Check, FileText, Leaf, Printer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useAppData } from '../../data/store'
import { noApp } from '../../lib/nativo'
import { PlanDocument } from '../plans/PlanDocument'
import { buttonClass } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { firstLine, MealIcon, Panel, Progress, type PatientScreenProps } from './shared'

/** Plano do dia: as refeições publicadas, com as opções e a marcação de "feita". */
export function PlanoScreen({ patient, profile, diet }: PatientScreenProps) {
  const { patientLogs, addPatientLog, deletePatientLog } = useAppData()
  const [open, setOpen] = useState<PlanSection>()
  const [full, setFull] = useState(false)
  const today = dayKey()

  if (!diet) {
    return (
      <Panel>
        <h1 className="font-display text-2xl text-brand-900">Meu plano alimentar</h1>
        <p className="mt-2 text-sm text-muted">O seu plano aparece aqui assim que a {profile.shortName} publicar. Rascunhos não aparecem para você.</p>
      </Panel>
    )
  }

  const meals = diet.sections.filter((s) => s.kind === 'refeicao')
  const guidance = diet.sections.filter((s) => s.kind !== 'refeicao')
  const doneLogs = logsOf(patientLogs, patient.id, 'refeicao').filter((log) => log.date === today)
  const doneIds = new Set(doneLogs.map((log) => log.data.sectionId))

  function toggle(meal: PlanSection) {
    const log = doneLogs.find((item) => item.data.sectionId === meal.id)
    if (log) deletePatientLog(log.id)
    else addPatientLog(patient.id, 'refeicao', today, { sectionId: meal.id, title: meal.title })
  }

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Plano atual</p>
        <h1 className="font-display text-3xl font-medium text-brand-900">{diet.name}</h1>
        <p className="mt-1 text-sm text-muted">
          Atualizado em {formatShortDate(diet.updatedAt.slice(0, 10))} · <span className="font-semibold text-good">Publicado pela sua nutricionista</span>
        </p>
      </div>

      <div className="flex rounded-full bg-surface p-1 shadow-card ring-1 ring-line ring-inset">
        {[
          ['Por dia', false],
          ['Plano completo', true],
        ].map(([label, value]) => (
          <button
            key={String(label)}
            type="button"
            aria-pressed={full === value}
            onClick={() => setFull(value as boolean)}
            className={`h-9 flex-1 cursor-pointer rounded-full text-sm font-semibold ${full === value ? 'bg-brand-100 text-brand-900' : 'text-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {full ? (
        <Panel className="md:p-8">
          <div className="mb-4 flex justify-end">
            {/* No app, abre na mesma tela (sem abas); no navegador, numa aba nova. */}
            <Link to={`/impressao/plano/${diet.id}`} target={noApp ? undefined : '_blank'} className={buttonClass('secondary')}>
              <Printer className="size-4" aria-hidden />
              Imprimir ou PDF
            </Link>
          </div>
          <PlanDocument plan={diet} patientName={patient.name.replace(/\s*\(demo\)\s*/i, '')} />
        </Panel>
      ) : (
        <>
          <Panel>
            <p className="text-sm font-semibold text-muted first-letter:uppercase">{formatDate(new Date(), "EEEE, d 'de' MMMM")}</p>
            <div className="mt-1 mb-2 flex items-baseline justify-between gap-3">
              <h2 className="font-bold">Seu dia, no seu ritmo</h2>
              <span className="text-sm text-muted">
                {doneIds.size} de {meals.length} refeições
              </span>
            </div>
            <Progress value={meals.length ? (doneIds.size / meals.length) * 100 : 0} label="Refeições feitas hoje" />
          </Panel>

          <ul className="grid gap-3">
            {meals.map((meal) => {
              const done = doneIds.has(meal.id)
              return (
                <li key={meal.id} className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line ring-inset">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                      <MealIcon title={meal.title} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">{meal.title}</p>
                      {meal.detail && <p className="text-xs font-semibold text-muted">{meal.detail}</p>}
                      {meal.groups[0] && <p className="mt-1 line-clamp-2 text-sm text-muted">{firstLine(meal.groups[0].body)}</p>}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setOpen(meal)} className="h-9 cursor-pointer rounded-full px-3.5 text-sm font-semibold text-brand-700 ring-1 ring-line ring-inset hover:bg-brand-50">
                      {meal.groups.length > 1 ? `Ver as ${meal.groups.length} opções` : 'Ver detalhes'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggle(meal)}
                      className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ${done ? 'bg-good-soft text-good' : 'bg-brand-700 text-white dark:text-canvas'}`}
                    >
                      <Check className="size-4" aria-hidden />
                      {done ? 'Feita' : 'Marcar como feita'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>

          {diet.intro && (
            <Panel className="bg-brand-50">
              <p className="flex items-center gap-2 font-bold text-brand-900">
                <Leaf className="size-4" aria-hidden />
                Um lembrete da {profile.shortName}
              </p>
              <p className="mt-1.5 text-sm">{diet.intro}</p>
            </Panel>
          )}

          {guidance.length > 0 && (
            <Panel>
              <h2 className="mb-2 flex items-center gap-2 font-bold">
                <FileText className="size-4.5 text-brand-700" aria-hidden />
                Orientações do plano
              </h2>
              <ul className="divide-y divide-line">
                {guidance.map((section) => (
                  <li key={section.id}>
                    <button type="button" onClick={() => setOpen(section)} className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-sm font-semibold">
                      {section.title}
                      <span className="text-brand-700">Ver</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpen(undefined)} title={open?.title ?? ''}>
        {open && (
          <div className="grid gap-3 text-sm">
            {open.detail && <p className="font-semibold text-muted">{open.detail}</p>}
            {open.intro && <p>{open.intro}</p>}
            {open.groups.map((group, index) => (
              <div key={group.id} className="rounded-2xl bg-canvas/70 p-3.5">
                <p className="font-bold text-brand-900">{group.title || `Opção ${index + 1}`}</p>
                <ul className="mt-1.5 grid gap-1">
                  {group.body
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                </ul>
              </div>
            ))}
            {open.notes && <p className="whitespace-pre-line text-muted">{open.notes}</p>}
            <p className="text-xs text-muted">As quantidades e orientações são as do seu plano individual. Na dúvida, fale com a {profile.shortName}.</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
