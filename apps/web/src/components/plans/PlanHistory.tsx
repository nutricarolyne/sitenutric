import type { MealPlan } from '@nutri/nucleo/types'
import { History, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { conectado, mensagemDeErro, versoesDaDieta } from '../../data/nuvem'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { useConfirm } from '../ui/ConfirmDialog'
import { Modal } from '../ui/Modal'

type Version = Awaited<ReturnType<typeof versoesDaDieta>>[number]

const statusLabel: Record<MealPlan['status'], string> = { rascunho: 'rascunho', ativo: 'em uso', arquivado: 'arquivada' }

/** Versões anteriores da dieta (o banco guarda uma a cada 10 minutos de edição e a cada mudança de situação). */
export function PlanHistory({ plan }: { plan: MealPlan }) {
  const { updatePlan } = useAppData()
  const confirm = useConfirm()
  const [versions, setVersions] = useState<Version[]>()
  const [open, setOpen] = useState(false)
  if (!conectado) return null

  async function show() {
    setOpen(true)
    try {
      setVersions(await versoesDaDieta(plan.id))
    } catch (error) {
      toast.error(mensagemDeErro(error))
      setVersions([])
    }
  }

  async function restore(version: Version) {
    if (!(await confirm({ title: 'Voltar para esta versão?', message: 'O conteúdo atual vira uma versão no histórico, então dá para voltar depois.', confirmLabel: 'Restaurar' }))) return
    updatePlan(plan.id, (p) => ({ ...p, intro: version.intro, sections: version.sections }))
    toast.success('Versão restaurada')
    setOpen(false)
  }

  return (
    <>
      <Button variant="secondary" onClick={() => void show()}>
        <History className="size-4" aria-hidden />
        Histórico
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Versões anteriores">
        {!versions ? (
          <p className="text-sm text-muted">Carregando…</p>
        ) : versions.length === 0 ? (
          <p className="text-sm text-muted">Ainda não há versões anteriores desta dieta.</p>
        ) : (
          <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
            {versions.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>
                  <span className="font-semibold">{new Date(v.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  <span className="block text-xs text-muted">
                    {v.name} · {statusLabel[v.status] ?? v.status} · {v.sections.length} seções
                  </span>
                </span>
                <Button size="sm" variant="ghost" onClick={() => void restore(v)}>
                  <RotateCcw className="size-3.5" aria-hidden />
                  Restaurar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  )
}
