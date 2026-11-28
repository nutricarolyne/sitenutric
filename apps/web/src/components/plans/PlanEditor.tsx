import type { MealPlan, PlanSection, PlanSectionKind } from '@nutri/nucleo/types'
import { ArrowDown, ArrowUp, BookmarkPlus, Copy, Droplets, Library, Plus, Trash2, UtensilsCrossed, X, FileText } from 'lucide-react'
import { useState } from 'react'
import { cloneSection, newGroup, newSection } from '../../data/planBase'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { inputClass, textareaClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { FoodLineInput } from './FoodLineInput'

const mealNames = ['Ao acordar - em jejum', 'Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Lanche da noite', 'Ceia', 'Pré-treino', 'Pós-treino']

// Cresce com o texto para digitar como no Word, sem rolagem interna.
const autoGrow = '[field-sizing:content]'
// Campos opcionais ocupam só uma linha enquanto estão vazios.
const optionalClass = textareaClass.replace('min-h-20', 'min-h-11')

interface PlanEditorProps {
  plan: MealPlan
  /** Meta de água calculada a partir do peso, quando a paciente tem medição. */
  suggestedWater?: string
  /** Grupo que recebe os alimentos clicados no painel lateral. */
  activeGroupId?: string
  onFocusGroup?: (groupId: string) => void
}

export function PlanEditor({ plan, suggestedWater, activeGroupId, onFocusGroup }: PlanEditorProps) {
  const { updatePlan, sectionTemplates, saveSectionTemplate } = useAppData()
  const confirm = useConfirm()
  const [libraryOpen, setLibraryOpen] = useState(false)

  const setSections = (update: (sections: PlanSection[]) => PlanSection[]) =>
    updatePlan(plan.id, (p) => ({ ...p, sections: update(p.sections) }))

  const changeSection = (id: string, patch: Partial<PlanSection>) =>
    setSections((sections) => sections.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  function move(index: number, delta: number) {
    setSections((sections) => {
      const next = [...sections]
      const [item] = next.splice(index, 1)
      next.splice(index + delta, 0, item)
      return next
    })
  }

  function addSection(kind: PlanSectionKind) {
    setSections((sections) => [...sections, newSection(kind)])
  }

  async function removeSection(section: PlanSection) {
    if (await confirm({ title: `Remover "${section.title}" do plano?`, message: 'O conteúdo desta parte sai da dieta. Os modelos salvos não mudam.', confirmLabel: 'Remover', danger: true })) {
      setSections((sections) => sections.filter((s) => s.id !== section.id))
    }
  }

  function saveAsTemplate(section: PlanSection) {
    const name = window.prompt('Nome do modelo:', section.title)
    if (name?.trim()) saveSectionTemplate(name.trim(), section)
  }

  return (
    <div className="grid gap-4">
      <Card className="p-4 md:p-5">
        <label className="block text-sm font-semibold" htmlFor="plano-orientacao">
          Orientação geral
        </label>
        <textarea
          id="plano-orientacao"
          value={plan.intro}
          onChange={(e) => updatePlan(plan.id, (p) => ({ ...p, intro: e.target.value }))}
          className={`${textareaClass} mt-1.5 ${autoGrow}`}
        />
      </Card>

      {plan.sections.map((section, index) => (
        <Card key={section.id} className="scroll-mt-14 p-4 md:p-5" id={`secao-${section.id}`}>
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-label="Título da seção"
              list="nomes-refeicao"
              value={section.title}
              onChange={(e) => changeSection(section.id, { title: e.target.value })}
              className={`${inputClass} min-w-40 flex-1 font-bold`}
            />
            {section.kind !== 'texto' && (
              <input
                aria-label={section.kind === 'agua' ? 'Meta de água' : 'Horário'}
                placeholder={section.kind === 'agua' ? 'Meta: 3,0 a 3,5 litros por dia' : 'Horário: 12:00 a 12:30'}
                value={section.detail ?? ''}
                onChange={(e) => changeSection(section.id, { detail: e.target.value })}
                className={`${inputClass} min-w-40 flex-1`}
              />
            )}
            <div className="flex items-center">
              <Button variant="ghost" size="sm" aria-label={`Subir ${section.title}`} title="Subir" disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUp className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" size="sm" aria-label={`Descer ${section.title}`} title="Descer" disabled={index === plan.sections.length - 1} onClick={() => move(index, 1)}>
                <ArrowDown className="size-4" aria-hidden />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Duplicar ${section.title}`}
                title="Duplicar"
                onClick={() => setSections((sections) => [...sections.slice(0, index + 1), cloneSection(section), ...sections.slice(index + 1)])}
              >
                <Copy className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" size="sm" aria-label={`Salvar ${section.title} como modelo`} title="Salvar como modelo" onClick={() => saveAsTemplate(section)}>
                <BookmarkPlus className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" size="sm" aria-label={`Remover ${section.title}`} title="Remover" onClick={() => removeSection(section)}>
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </div>
          </div>

          {section.kind === 'agua' && suggestedWater && (
            <Button variant="secondary" size="sm" className="mt-2" onClick={() => changeSection(section.id, { detail: suggestedWater })}>
              <Droplets className="size-3.5" aria-hidden />
              Usar {suggestedWater} (35 ml por kg)
            </Button>
          )}

          <textarea
            aria-label={`Texto de abertura de ${section.title}`}
            placeholder="Texto de abertura (opcional)"
            value={section.intro ?? ''}
            onChange={(e) => changeSection(section.id, { intro: e.target.value })}
            className={`${optionalClass} mt-3 ${autoGrow}`}
          />

          {section.kind !== 'agua' && (
            <div className="mt-3 grid gap-3">
              {section.groups.map((group) => (
                <div
                  key={group.id}
                  onClick={() => onFocusGroup?.(group.id)}
                  onFocus={() => onFocusGroup?.(group.id)}
                  className={`rounded-2xl p-3 transition-colors ${activeGroupId === group.id ? 'bg-brand-50 ring-2 ring-brand-700 ring-inset' : 'bg-canvas/70'}`}
                >
                  <div className="flex items-center gap-1">
                    <input
                      aria-label="Título do grupo"
                      placeholder="Título: Opção 1, Proteína (escolher 1)..."
                      value={group.title}
                      onChange={(e) =>
                        changeSection(section.id, { groups: section.groups.map((g) => (g.id === group.id ? { ...g, title: e.target.value } : g)) })
                      }
                      className={`${inputClass} h-9 flex-1 bg-surface font-semibold`}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remover ${group.title || 'grupo'}`}
                      title="Remover grupo"
                      onClick={() => changeSection(section.id, { groups: section.groups.filter((g) => g.id !== group.id) })}
                    >
                      <X className="size-4" aria-hidden />
                    </Button>
                  </div>
                  <FoodLineInput
                    label={`Itens de ${group.title || section.title}, um por linha`}
                    placeholder="Digite um alimento ou um item por linha"
                    value={group.body}
                    onChange={(body) =>
                      changeSection(section.id, { groups: section.groups.map((g) => (g.id === group.id ? { ...g, body } : g)) })
                    }
                    className={`${textareaClass} mt-2 bg-surface ${autoGrow}`}
                  />
                </div>
              ))}
              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const options = section.groups.filter((g) => /^Opção \d+/.test(g.title)).length
                    const title = section.kind === 'refeicao' ? `Opção ${options + 1}` : ''
                    changeSection(section.id, { groups: [...section.groups, newGroup(title)] })
                  }}
                >
                  <Plus className="size-3.5" aria-hidden />
                  {section.kind === 'refeicao' ? 'Adicionar opção' : 'Adicionar grupo'}
                </Button>
              </div>
            </div>
          )}

          <textarea
            aria-label={`Observações de ${section.title}`}
            placeholder="Observações (opcional)"
            value={section.notes ?? ''}
            onChange={(e) => changeSection(section.id, { notes: e.target.value })}
            className={`${optionalClass} mt-3 ${autoGrow}`}
          />
        </Card>
      ))}

      <datalist id="nomes-refeicao">
        {mealNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => addSection('refeicao')}>
          <UtensilsCrossed className="size-4" aria-hidden />
          Refeição
        </Button>
        <Button variant="secondary" onClick={() => addSection('texto')}>
          <FileText className="size-4" aria-hidden />
          Texto
        </Button>
        <Button variant="secondary" onClick={() => addSection('agua')}>
          <Droplets className="size-4" aria-hidden />
          Água
        </Button>
        <Button onClick={() => setLibraryOpen(true)}>
          <Library className="size-4" aria-hidden />
          Inserir dos meus modelos
        </Button>
      </div>

      <Modal open={libraryOpen} onClose={() => setLibraryOpen(false)} title="Meus modelos">
        <ul className="grid max-h-[60vh] gap-1.5 overflow-y-auto">
          {sectionTemplates.map((template) => (
            <li key={template.id}>
              <button
                type="button"
                onClick={() => {
                  setSections((sections) => [...sections, cloneSection(template.section)])
                  setLibraryOpen(false)
                }}
                className="w-full cursor-pointer rounded-xl p-3 text-left hover:bg-brand-50"
              >
                <span className="block text-sm font-bold">{template.name}</span>
                <span className="block truncate text-xs text-muted">
                  {template.section.detail ?? template.section.groups.map((g) => g.title).filter(Boolean).join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  )
}
