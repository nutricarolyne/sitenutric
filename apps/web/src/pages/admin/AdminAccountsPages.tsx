import { normalizeText, pluralize } from '@nutri/nucleo/text'
import type { AccountRole, AccountStatus } from '@nutri/nucleo/types'
import { Ban, Clock, Search, UserCheck, UserX, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AccountList, displayName, statusOf } from '../../components/admin/accounts'
import { Card, StatTile, type TileTone } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../data/auth'
import { useAppData } from '../../data/store'

type RoleFilter = 'todos' | AccountRole

const roleFilters: { value: RoleFilter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'paciente', label: 'Pacientes' },
  { value: 'nutricionista', label: 'Nutricionista' },
  { value: 'admin', label: 'Admin' },
]

/** Cards de situação: cada um filtra a lista e conta as linhas que passam pela busca e pelo tipo. */
const statusCards: { value: AccountStatus; label: string; icon: LucideIcon; tone: TileTone }[] = [
  { value: 'ativo', label: 'Ativas', icon: UserCheck, tone: 'lime' },
  { value: 'pendente', label: 'Aguardando', icon: Clock, tone: 'peach' },
  { value: 'bloqueado', label: 'Bloqueadas', icon: Ban, tone: 'lilac' },
  { value: 'recusado', label: 'Recusadas', icon: UserX, tone: 'sky' },
]

export function AdminUsersPage() {
  const { account } = useAuth()
  const { accounts, patients } = useAppData()
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('todos')
  const [statusFilter, setStatusFilter] = useState<AccountStatus | null>(null)

  // Linhas que passam pela busca e pelo tipo; os cards contam a partir delas.
  const matching = useMemo(() => {
    const term = normalizeText(query.trim())
    return accounts
      .filter((item) => roleFilter === 'todos' || item.role === roleFilter)
      .filter((item) => normalizeText(`${displayName(item, patients)} ${item.email}`).includes(term))
  }, [accounts, patients, query, roleFilter])
  const visible = statusFilter ? matching.filter((item) => statusOf(item) === statusFilter) : matching
  const filtering = query.trim() !== '' || roleFilter !== 'todos' || statusFilter !== null

  function clearFilters() {
    setQuery('')
    setRoleFilter('todos')
    setStatusFilter(null)
  }

  return (
    <>
      <PageHeader title="Usuários" subtitle="Todas as contas do site: aprovar, bloquear, desbloquear e excluir." />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {statusCards.map(({ value, label, icon, tone }) => (
          <StatTile
            key={value}
            label={label}
            value={matching.filter((item) => statusOf(item) === value).length}
            icon={icon}
            tone={tone}
            active={statusFilter === value}
            onClick={() => setStatusFilter(statusFilter === value ? null : value)}
          />
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-4 size-4 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrar por nome ou e-mail"
            aria-label="Filtrar usuários"
            className="h-11 w-full rounded-xl bg-surface pr-4 pl-10 text-sm shadow-card placeholder:text-muted"
          />
        </div>
        <div role="group" aria-label="Filtrar por tipo de conta" className="flex overflow-x-auto rounded-xl bg-surface p-1 shadow-card">
          {roleFilters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={roleFilter === value}
              onClick={() => setRoleFilter(value)}
              className={`h-9 cursor-pointer rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${roleFilter === value ? 'bg-fill text-white' : 'text-muted hover:text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-2 text-sm text-muted" aria-live="polite">
        {pluralize(visible.length, 'conta', 'contas')}
        {statusFilter && ` · ${statusCards.find((card) => card.value === statusFilter)?.label.toLowerCase()}`}
      </p>
      <Card className="overflow-hidden">
        {visible.length > 0 ? (
          <AccountList accounts={visible} selfId={account?.id ?? ''} patients={patients} showRole />
        ) : accounts.length === 0 ? (
          <EmptyState title="Ainda não há contas" />
        ) : (
          <EmptyState title="Nenhuma conta com esses filtros">
            {filtering && (
              <button type="button" onClick={clearFilters} className="cursor-pointer font-semibold text-brand-700 hover:underline">
                Limpar filtros
              </button>
            )}
          </EmptyState>
        )}
      </Card>
    </>
  )
}
