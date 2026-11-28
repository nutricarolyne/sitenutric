import { formatTime } from '@nutri/nucleo/dates'
import { RefreshCw } from 'lucide-react'
import { ApiKeysCard } from '../../components/admin/ApiKeysCard'
import { CheckList } from '../../components/admin/CheckList'
import { useSystemChecks, type CheckGroup } from '../../components/admin/systemChecks'
import { Button } from '../../components/ui/Button'
import { SectionCard } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'

const groups: { id: CheckGroup; title: string }[] = [
  { id: 'servicos', title: 'Serviços e APIs' },
  { id: 'funcoes', title: 'Funções do sistema' },
  { id: 'dados', title: 'Dados' },
]

export function AdminSystemPage() {
  const { checks, checkedAt, running, run } = useSystemChecks()

  return (
    <>
      <PageHeader
        title="Funções e APIs"
        subtitle={checkedAt ? `Verificado às ${formatTime(checkedAt)}` : 'Verificando…'}
        actions={
          <Button variant="secondary" onClick={() => void run()} disabled={running}>
            <RefreshCw className={`size-4 ${running ? 'animate-spin' : ''}`} aria-hidden />
            Verificar de novo
          </Button>
        }
      />
      <div className="grid gap-4" aria-busy={running}>
        <ApiKeysCard onChange={() => void run()} />
        {groups.map(({ id, title }) => (
          <SectionCard key={id} title={title}>
            {checks ? <CheckList checks={checks.filter((check) => check.group === id)} /> : <p className="px-5 pb-3 text-sm text-muted md:px-6">Verificando…</p>}
          </SectionCard>
        ))}
      </div>
    </>
  )
}
