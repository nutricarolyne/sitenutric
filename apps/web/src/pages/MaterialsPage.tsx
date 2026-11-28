import { formatShortDate } from '@nutri/nucleo/dates'
import type { Material } from '@nutri/nucleo/types'
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { useConfirm } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, inputClass, textareaClass } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

export const materialKinds: Record<Material['kind'], string> = { orientacao: 'Orientação', receita: 'Receita', guia: 'Guia', link: 'Link' }

/** Materiais que a nutricionista publica para todas as pacientes ou para uma só. Rascunho não aparece no app. */
export function MaterialsPage() {
  const { materials, patients, saveMaterial, deleteMaterial } = useAppData()
  const confirm = useConfirm()
  const [editing, setEditing] = useState<Material | 'novo'>()
  const forWhom = (m: Material) => (m.patientId ? (patients.find((p) => p.id === m.patientId)?.name ?? 'Paciente') : 'Todas as pacientes')

  return (
    <>
      <PageHeader
        title="Materiais"
        subtitle="Orientações, receitas, guias e links para as pacientes. Só aparece no app o que estiver publicado."
        actions={
          <Button onClick={() => setEditing('novo')}>
            <Plus className="size-4" aria-hidden />
            Novo material
          </Button>
        }
      />
      <SectionCard title="Seus materiais">
        {materials.length > 0 ? (
          <ul className="divide-y divide-line">
            {materials.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3 md:px-6">
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-semibold">{m.title}</p>
                  <p className="text-xs text-muted">
                    {materialKinds[m.kind]} · {forWhom(m)} · atualizado em {formatShortDate(m.updatedAt)}
                  </p>
                </div>
                <Badge tone={m.published ? 'good' : 'neutral'}>{m.published ? 'Publicado' : 'Rascunho'}</Badge>
                <Button size="sm" variant="ghost" onClick={() => saveMaterial({ ...m, published: !m.published })}>
                  {m.published ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  {m.published ? 'Despublicar' : 'Publicar'}
                </Button>
                <Button size="sm" variant="ghost" aria-label="Editar" onClick={() => setEditing(m)}>
                  <Pencil className="size-4" aria-hidden />
                </Button>
                <Button size="sm" variant="ghost" aria-label="Excluir" onClick={async () => (await confirm({ title: `Excluir "${m.title}"?`, message: 'Sai do app das pacientes também.', confirmLabel: 'Excluir', danger: true })) && deleteMaterial(m.id)}>
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nenhum material ainda">Crie uma orientação, receita ou guia para as suas pacientes.</EmptyState>
        )}
      </SectionCard>
      <MaterialModal material={editing === 'novo' ? undefined : editing} open={Boolean(editing)} onClose={() => setEditing(undefined)} />
    </>
  )
}

function MaterialModal({ material, open, onClose }: { material?: Material; open: boolean; onClose: () => void }) {
  const { patients, saveMaterial } = useAppData()
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (k: string) => String(data.get(k) ?? '').trim()
    const link = text('link')
    if (!text('titulo')) return setError('Escreva o título.')
    if (link && !/^https?:\/\//.test(link)) return setError('O link precisa começar com http:// ou https://')
    if (!text('texto') && !link) return setError('Escreva o texto ou coloque um link.')
    saveMaterial({
      id: material?.id,
      title: text('titulo'),
      kind: text('tipo') as Material['kind'],
      text: text('texto') || undefined,
      link: link || undefined,
      patientId: text('paciente') || undefined,
      published: data.get('publicado') === 'on',
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={material ? 'Editar material' : 'Novo material'} size="wide">
      <form onSubmit={submit} onChange={() => setError('')} className="grid gap-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
          <Field label="Título">
            <input name="titulo" defaultValue={material?.title} maxLength={200} className={inputClass} />
          </Field>
          <Field label="Tipo">
            <select name="tipo" defaultValue={material?.kind ?? 'orientacao'} className={inputClass}>
              {Object.entries(materialKinds).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Texto (ingredientes, modo de preparo, orientação...)">
          <textarea name="texto" rows={8} defaultValue={material?.text} maxLength={20000} className={textareaClass} />
        </Field>
        <Field label="Link (opcional: vídeo, PDF, site)">
          <input name="link" defaultValue={material?.link} placeholder="https://" className={inputClass} />
        </Field>
        <Field label="Para quem">
          <select name="paciente" defaultValue={material?.patientId ?? ''} className={inputClass}>
            <option value="">Todas as pacientes</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                Só para {p.name}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="publicado" defaultChecked={material?.published ?? true} className="size-4.5 accent-fill" />
          Publicar agora (aparece no app da paciente)
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <Button type="submit">Salvar</Button>
      </form>
    </Modal>
  )
}
