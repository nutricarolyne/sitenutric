import { normalizeText } from '@nutri/nucleo/text'
import type { MealPlan } from '@nutri/nucleo/types'
import { Plus, Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { foodCategories } from '../../data/foods'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { inputClass } from '../ui/Field'
import { PlanDocument } from './PlanDocument'

type PanelTab = 'alimentos' | 'paciente' | 'previa'

interface DietSidePanelProps {
  plan: MealPlan
  patientName?: string
  facts?: { label: string; value?: string }[]
  /** Onde o próximo alimento entra, por exemplo "Almoço › Opção 1". */
  targetLabel?: string
  onInsert: (food: string, mode: 'linha' | 'ou') => void
}

export function DietSidePanel({ plan, patientName, facts, targetLabel, onInsert }: DietSidePanelProps) {
  const { foods, addFood, removeFood } = useAppData()
  const [tab, setTab] = useState<PanelTab>('alimentos')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const [lastAdded, setLastAdded] = useState<string>()

  function insert(food: string, mode: 'linha' | 'ou') {
    onInsert(food, mode)
    setLastAdded(food)
  }

  const tabs: { id: PanelTab; label: string }[] = [
    { id: 'alimentos', label: 'Alimentos' },
    ...(facts ? [{ id: 'paciente' as const, label: 'Paciente' }] : []),
    { id: 'previa', label: 'Prévia' },
  ]

  const term = normalizeText(query.trim())
  const filtered = foods.filter((food) => normalizeText(food.label).includes(term))

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const label = String(data.get('label') ?? '').trim()
    if (!label) return
    addFood(String(data.get('category')), label)
    event.currentTarget.reset()
  }

  return (
    <div>
      <div role="tablist" aria-label="Painel da dieta" className="mt-4 mb-4 flex gap-1 rounded-xl bg-canvas p-1">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-9 flex-1 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${tab === id ? 'bg-surface shadow-card' : 'text-muted hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'alimentos' && (
        <>
          {/* Fica visível ao rolar a lista, porque no celular a dieta fica atrás desta janela. */}
          <div role="status" className="sticky top-0 z-10 mb-3 rounded-xl bg-brand-50 px-3 py-2 text-xs">
            <p>
              <span className="text-muted">Inserindo em: </span>
              <span className="font-bold">{targetLabel ?? 'clique em um grupo da dieta'}</span>
            </p>
            {lastAdded && <p className="mt-0.5 truncate font-semibold text-good">Adicionado: {lastAdded}</p>}
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar alimento"
              aria-label="Buscar alimento"
              className={`${inputClass} h-10 pl-9`}
            />
          </div>

          <div className="grid gap-4">
            {foodCategories.map((category) => {
              const items = filtered.filter((food) => food.category === category)
              if (items.length === 0) return null
              return (
                <section key={category}>
                  <h3 className="mb-1.5 text-xs font-bold text-muted">{category}</h3>
                  <ul className="grid gap-1">
                    {items.map((food) => (
                      <li key={food.id} className="flex items-stretch gap-1">
                        <button
                          type="button"
                          disabled={!targetLabel}
                          onClick={() => insert(food.label, 'linha')}
                          title="Adicionar como novo item"
                          className="min-w-0 flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-sm ring-1 ring-line ring-inset hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {food.label}
                        </button>
                        <button
                          type="button"
                          disabled={!targetLabel}
                          onClick={() => insert(food.label, 'ou')}
                          aria-label={`Adicionar ${food.label} como alternativa, com OU`}
                          title="Adicionar na mesma linha, com OU"
                          className="w-10 shrink-0 cursor-pointer rounded-lg text-xs font-bold text-brand-700 ring-1 ring-line ring-inset hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          OU
                        </button>
                        {editing && (
                          <button
                            type="button"
                            onClick={() => removeFood(food.id)}
                            aria-label={`Remover ${food.label} da lista`}
                            title="Remover da lista"
                            className="w-8 shrink-0 cursor-pointer rounded-lg text-muted ring-1 ring-line ring-inset hover:text-danger"
                          >
                            <X className="mx-auto size-3.5" aria-hidden />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
            {filtered.length === 0 && <p className="text-sm text-muted">Nenhum alimento encontrado.</p>}
          </div>

          <form onSubmit={handleAdd} className="mt-5 grid gap-2 border-t border-line pt-4">
            <p className="text-sm font-bold">Novo alimento</p>
            <input name="label" required aria-label="Alimento com a medida" placeholder="Ex.: 1 ovo cozido" className={`${inputClass} h-10`} />
            <div className="flex gap-2">
              <select name="category" aria-label="Categoria" className={`${inputClass} h-10 min-w-0 flex-1`}>
                {foodCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <Button type="submit" size="sm" className="h-10">
                <Plus className="size-3.5" aria-hidden />
                Salvar
              </Button>
            </div>
            <button type="button" onClick={() => setEditing(!editing)} className="cursor-pointer justify-self-start text-xs font-semibold text-muted hover:text-ink hover:underline">
              {editing ? 'Concluir edição da lista' : 'Remover alimentos da lista'}
            </button>
          </form>
        </>
      )}

      {tab === 'paciente' && facts && (
        <dl className="grid gap-3 text-sm">
          {facts.filter((fact) => fact.value).map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs font-semibold text-muted">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
          {facts.every((fact) => !fact.value) && <p className="text-muted">Nada preenchido no prontuário ainda.</p>}
        </dl>
      )}

      {tab === 'previa' && <PlanDocument plan={plan} patientName={patientName} />}
    </div>
  )
}
