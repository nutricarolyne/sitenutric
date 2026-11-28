import { currentQuery, matchFoods } from '@nutri/nucleo/foodSearch'
import { Plus, Search } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { useAppData } from '../../data/store'

interface FoodLineInputProps {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  className?: string
}

/** Campo de itens da dieta: ao digitar, sugere alimentos da lista para a linha atual. */
export function FoodLineInput({ value, onChange, label, placeholder, className = '' }: FoodLineInputProps) {
  const { foods, addFood } = useAppData()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const listId = useId()
  const [range, setRange] = useState<{ query: string; from: number; to: number } | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const typed = range?.query.trim() ?? ''
  const matches = range ? matchFoods(foods, typed) : []
  const exact = matches.some((food) => food.label.toLowerCase() === typed.toLowerCase())
  const canAdd = typed.length >= 2 && !exact
  const open = range !== null && !exact && typed.length >= 2
  // A última posição da lista é a ação de adicionar o que foi digitado.
  const optionCount = matches.length + (canAdd ? 1 : 0)

  function refresh(next: string, caret: number) {
    setRange(currentQuery(next, caret))
    setActiveIndex(0)
  }

  function apply(text: string) {
    if (!range) return
    const next = value.slice(0, range.from) + text + value.slice(range.to)
    const caret = range.from + text.length
    onChange(next)
    setRange(null)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.setSelectionRange(caret, caret)
    })
  }

  function addTyped() {
    addFood('Outros', typed)
    apply(typed)
  }

  function choose(index: number) {
    if (index < matches.length) apply(matches[index].label)
    else if (canAdd) addTyped()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      setRange(null)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % optionCount)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index - 1 + optionCount) % optionCount)
    } else if (event.key === 'Enter' && matches.length > 0) {
      // Sem resultado, Enter continua criando uma nova linha com o texto digitado.
      event.preventDefault()
      choose(activeIndex)
    }
  }

  return (
    <div className="relative">
      <textarea
        ref={inputRef}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          refresh(e.target.value, e.target.selectionStart)
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setRange(null)}
        className={className}
      />

      {open && (
        // preventDefault mantém o foco no campo enquanto a opção é clicada.
        <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-2xl bg-surface shadow-xl ring-1 ring-line sm:right-auto sm:w-96">
          <p className="flex items-center justify-between gap-2 border-b border-line px-3 py-2 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Search className="size-3.5" aria-hidden />
              Alimentos encontrados
            </span>
            {matches.length} {matches.length === 1 ? 'opção' : 'opções'}
          </p>

          <ul id={listId} role="listbox" aria-label="Alimentos encontrados">
            {matches.map((food, index) => (
              <li
                key={food.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onClick={() => choose(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`cursor-pointer px-3 py-2 ${index === activeIndex ? 'bg-brand-50' : ''}`}
              >
                <span className="block text-sm font-semibold">{food.label}</span>
                <span className="block text-xs text-muted">{food.category}</span>
              </li>
            ))}
            {canAdd && (
              <li
                id={`${listId}-${matches.length}`}
                role="option"
                aria-selected={activeIndex === matches.length}
                onClick={addTyped}
                onMouseEnter={() => setActiveIndex(matches.length)}
                className={`flex cursor-pointer items-center gap-1.5 border-t border-line px-3 py-2 text-sm font-semibold text-brand-700 ${activeIndex === matches.length ? 'bg-brand-50' : ''}`}
              >
                <Plus className="size-4 shrink-0" aria-hidden />
                <span className="min-w-0 truncate">Adicionar “{typed}” à lista</span>
              </li>
            )}
          </ul>

          <p className="hidden gap-3 border-t border-line px-3 py-1.5 text-[11px] text-muted md:flex">
            <span>↑↓ Navegar</span>
            <span>Enter Selecionar</span>
            <span>Esc Fechar</span>
          </p>
        </div>
      )}
    </div>
  )
}
