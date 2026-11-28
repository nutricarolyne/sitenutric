import { normalizeText } from '@nutri/nucleo/text'
import { Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAppData } from '../../data/store'
import { Avatar } from '../ui/Avatar'

const MAX_RESULTS = 6

export function GlobalSearch() {
  const { patients } = useAppData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)

  const term = normalizeText(query.trim())
  const results = term ? patients.filter((p) => normalizeText(p.name).includes(term)).slice(0, MAX_RESULTS) : []

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (results[0]) {
      setQuery('')
      navigate(`/pacientes/${results[0].id}`)
    }
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" aria-hidden />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Buscar paciente"
        aria-label="Buscar paciente"
        className="h-11 w-full rounded-full bg-surface pr-4 pl-10 text-sm shadow-card placeholder:text-muted"
      />
      {focused && term && (
        // preventDefault mantém o foco no campo até o clique no resultado terminar.
        <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-13 z-20 rounded-2xl bg-surface p-2 shadow-xl">
          {results.length > 0 ? (
            results.map((patient) => (
              <Link
                key={patient.id}
                to={`/pacientes/${patient.id}`}
                onClick={() => setQuery('')}
                className="flex items-center gap-3 rounded-xl p-2 hover:bg-brand-50"
              >
                <Avatar name={patient.name} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{patient.name}</span>
                  {patient.goal && <span className="block truncate text-xs text-muted">{patient.goal}</span>}
                </span>
              </Link>
            ))
          ) : (
            <p className="p-3 text-sm text-muted">Nenhum paciente encontrado</p>
          )}
        </div>
      )}
    </form>
  )
}
