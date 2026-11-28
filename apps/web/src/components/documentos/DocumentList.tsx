import { formatShortDate } from '@nutri/nucleo/dates'
import type { PatientDocument } from '@nutri/nucleo/types'
import { CheckCircle2, ExternalLink, FileText, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { useConfirm } from '../ui/ConfirmDialog'
import { Field, inputClass } from '../ui/Field'

const kindLabels: Record<PatientDocument['kind'], string> = { exame: 'Exame', documento: 'Documento', orientacao: 'Orientação' }

/**
 * Exames e documentos com arquivo. A paciente envia os dela; a nutricionista envia orientações,
 * abre, marca como conferido e exclui. Os arquivos ficam privados, na pasta da ficha.
 */
export function DocumentList({ patientId, as }: { patientId: string; as: 'nutricionista' | 'paciente' }) {
  const { documents, addDocument, documentUrl, updateDocument, deleteDocument } = useAppData()
  const confirm = useConfirm()
  const list = documents.filter((d) => d.patientId === patientId)
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<PatientDocument['kind']>(as === 'paciente' ? 'exame' : 'orientacao')
  const [examDate, setExamDate] = useState('')
  const [busy, setBusy] = useState(false)
  const [fileName, setFileName] = useState('')

  async function send(event: FormEvent) {
    event.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) return void toast.info('Escolha o arquivo (PDF, JPG ou PNG).')
    setBusy(true)
    const ok = await addDocument({ patientId, name: name.trim() || file.name, kind, sentBy: as, examDate: examDate || undefined }, file)
    setBusy(false)
    if (ok) {
      setName('')
      setExamDate('')
      if (fileRef.current) fileRef.current.value = ''
      setFileName('')
    }
  }

  async function open(doc: PatientDocument) {
    // A janela abre antes, senão o navegador do celular bloqueia por não ser um toque direto.
    const win = window.open('', '_blank')
    try {
      const url = await documentUrl(doc)
      if (win) win.location.href = url
      else window.location.href = url
    } catch {
      win?.close()
      toast.error('Não deu para abrir o arquivo agora.')
    }
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <form onSubmit={send} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl bg-canvas/70 p-4">
        <p className="font-semibold">{as === 'paciente' ? 'Enviar exame ou documento' : 'Enviar arquivo para a paciente'}</p>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
          <Field label="Nome (opcional)">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Hemograma de novembro" maxLength={200} className={inputClass} />
          </Field>
          {as === 'nutricionista' ? (
            <Field label="Tipo">
              <select value={kind} onChange={(e) => setKind(e.target.value as PatientDocument['kind'])} className={inputClass}>
                <option value="orientacao">Orientação</option>
                <option value="documento">Documento</option>
                <option value="exame">Exame</option>
              </select>
            </Field>
          ) : (
            <Field label="Data do exame (opcional)">
              <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className={`${inputClass} min-w-0`} />
            </Field>
          )}
        </div>
        <label className="flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-brand-300 bg-surface px-3 py-3 hover:bg-brand-50">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <FileText className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{fileName || 'Escolher arquivo'}</span>
            <span className="block text-xs text-muted">{fileName ? 'Toque para trocar' : 'Foto ou PDF do exame'}</span>
          </span>
          <input ref={fileRef} type="file" accept="application/pdf,image/jpeg,image/png" aria-label="Arquivo" className="sr-only" onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? '')} />
        </label>
        <div>
          <Button type="submit" disabled={busy}>
            <Upload className="size-4" aria-hidden />
            {busy ? 'Enviando…' : 'Enviar'}
          </Button>
        </div>
        <p className="text-xs text-muted">PDF, JPG ou PNG, até 15 MB. O arquivo fica privado: só você e {as === 'paciente' ? 'a sua nutricionista' : 'a paciente'} veem.</p>
      </form>

      {list.length > 0 ? (
        <ul className="divide-y divide-line">
          {list.map((doc) => (
            <li key={doc.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <FileText className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{doc.name}</p>
                <p className="text-xs text-muted">
                  {kindLabels[doc.kind]} · enviado por {doc.sentBy === 'paciente' ? 'paciente' : 'nutricionista'} em {formatShortDate(doc.createdAt)}
                  {doc.examDate && ` · exame de ${formatShortDate(doc.examDate)}`}
                </p>
              </div>
              {doc.sentBy === 'paciente' && (doc.reviewedAt ? <Badge tone="good" icon={CheckCircle2}>Conferido</Badge> : <Badge tone="warn">Aguardando conferência</Badge>)}
              <Button size="sm" variant="secondary" onClick={() => void open(doc)}>
                <ExternalLink className="size-3.5" aria-hidden />
                Abrir
              </Button>
              {as === 'nutricionista' && (
                <>
                  {doc.sentBy === 'paciente' && !doc.reviewedAt && (
                    <Button size="sm" variant="ghost" onClick={() => updateDocument(doc.id, { reviewedAt: new Date().toISOString() })}>
                      Marcar conferido
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Excluir ${doc.name}`}
                    onClick={async () => (await confirm({ title: `Excluir ${doc.name}?`, message: 'O arquivo é apagado e não dá para desfazer.', confirmLabel: 'Excluir', danger: true })) && deleteDocument(doc.id)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Nenhum arquivo ainda.</p>
      )}
    </div>
  )
}
