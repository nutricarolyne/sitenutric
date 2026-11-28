import type { Account } from '@nutri/nucleo/types'
import { ArrowRight, ClipboardList, KeyRound, UserRound, Users } from 'lucide-react'
import { Link } from 'react-router'
import { checkBadges } from '../../components/admin/CheckList'
import { AccountList, statusOf } from '../../components/admin/accounts'
import { useSystemChecks, type CheckStatus } from '../../components/admin/systemChecks'
import { Badge } from '../../components/ui/Badge'
import { SectionCard, StatTile } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../data/auth'
import { conectado, resumoAdmin } from '../../data/nuvem'
import { useAppData } from '../../data/store'
import { useEffect, useState } from 'react'

const RECENT = 5

function SeeAll({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
      {label}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  )
}

export function AdminOverviewPage() {
  const { account } = useAuth()
  const { accounts, patients } = useAppData()
  const { checks } = useSystemChecks()
  // Com o servidor o admin não abre fichas clínicas: os números vêm prontos do banco.
  const [resumo, setResumo] = useState<{ pacientes: number; pre_cadastros: number; com_acesso: number }>()
  useEffect(() => {
    if (conectado) void resumoAdmin().then(setResumo, () => undefined)
  }, [accounts])
  const selfId = account?.id ?? ''

  const count = (filter: (item: Account) => boolean) => accounts.filter(filter).length
  const recent = accounts
    .filter((item) => item.createdAt)
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
    .slice(0, RECENT)
  const summary = (['erro', 'atencao', 'ok', 'desligado'] as CheckStatus[])
    .map((status) => ({ status, total: checks?.filter((check) => check.status === status).length ?? 0 }))
    .filter(({ total }) => total > 0)

  return (
    <>
      <PageHeader title="Visão geral" subtitle="Contas, pacientes e o estado do site." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Pacientes cadastradas" value={resumo?.pacientes ?? patients.length} icon={Users} tone="sky" />
        <StatTile label="Pré-cadastros" value={resumo?.pre_cadastros ?? patients.filter((patient) => patient.status === 'pre-cadastro').length} icon={ClipboardList} tone="peach" />
        <StatTile label="Pacientes com acesso" value={resumo?.com_acesso ?? count((item) => item.role === 'paciente' && statusOf(item) === 'ativo')} icon={UserRound} tone="lime" />
        <StatTile label="Contas no total" value={accounts.length} icon={KeyRound} tone="lilac" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SectionCard title="Contas criadas pelo site" action={<SeeAll to="/admin/usuarios" label="Todos os usuários" />}>
          {recent.length > 0 ? <AccountList accounts={recent} selfId={selfId} patients={patients} showRole /> : <EmptyState title="Ninguém criou conta pelo site ainda" />}
        </SectionCard>

        <SectionCard title="Funções e APIs" action={<SeeAll to="/admin/sistema" label="Detalhes" />}>
          {checks ? (
            <div className="flex flex-wrap gap-2 px-5 pb-3 md:px-6">
              {summary.map(({ status, total }) => (
                <Badge key={status} tone={checkBadges[status].tone} icon={checkBadges[status].icon}>
                  {total} · {checkBadges[status].label}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="px-5 pb-3 text-sm text-muted md:px-6">Verificando…</p>
          )}
          {checks?.some((check) => check.status === 'erro' || check.status === 'atencao') && (
            <ul className="grid gap-1 px-5 pb-2 text-sm md:px-6">
              {checks
                .filter((check) => check.status === 'erro' || check.status === 'atencao')
                .map((check) => (
                  <li key={check.id}>
                    <span className="font-semibold">{check.label}:</span> <span className="text-muted">{check.detail}</span>
                  </li>
                ))}
            </ul>
          )}
        </SectionCard>
      </div>

    </>
  )
}
