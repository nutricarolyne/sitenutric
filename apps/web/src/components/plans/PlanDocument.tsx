import type { MealPlan, PlanSection } from '@nutri/nucleo/types'
import { signature, useProfile } from '../../data/profile'

const lines = (text?: string) => (text ?? '').split('\n').map((line) => line.trim()).filter(Boolean)

// Grupos e seções ainda vazios não aparecem na prévia nem na impressão.
const filledGroups = (section: PlanSection) => section.groups.filter((group) => lines(group.body).length > 0)
const hasContent = (section: PlanSection) =>
  Boolean(section.detail?.trim()) || lines(section.intro).length > 0 || lines(section.notes).length > 0 || filledGroups(section).length > 0

function SectionView({ section }: { section: PlanSection }) {
  const heading =
    section.kind === 'agua' && section.detail
      ? `${section.title}: ${section.detail}`
      : section.detail
        ? `${section.title} - ${section.detail}`
        : section.title

  return (
    <section className="plan-section">
      <h2 className="plan-heading">{heading}</h2>
      {lines(section.intro).map((line) => (
        <p key={line} className="plan-text">
          {line}
        </p>
      ))}
      {filledGroups(section).map((group) => (
        <div key={group.id} className="plan-group">
          {group.title && <h3 className="plan-group-title">{group.title}</h3>}
          <ul className="plan-list">
            {lines(group.body).map((line, index) => (
              <li key={`${index}-${line}`}>{line}</li>
            ))}
          </ul>
        </div>
      ))}
      {lines(section.notes).map((line) => (
        <p key={line} className="plan-note">
          {line}
        </p>
      ))}
    </section>
  )
}

/** Conteúdo do plano, usado na pré-visualização e na impressão. Assinado pela nutricionista dona do plano. */
export function PlanDocument({ plan, patientName }: { plan: MealPlan; patientName?: string }) {
  const profile = useProfile(plan.ownerId)
  return (
    <div className="plan-document">
      <h1 className="plan-title">Plano alimentar</h1>
      {patientName && <p className="plan-patient">{patientName}</p>}
      {lines(plan.intro).map((line) => (
        <p key={line} className="plan-intro">
          {line}
        </p>
      ))}
      {plan.sections.filter(hasContent).map((section) => (
        <SectionView key={section.id} section={section} />
      ))}
      <p className="plan-signature">{signature(profile)}</p>
    </div>
  )
}
