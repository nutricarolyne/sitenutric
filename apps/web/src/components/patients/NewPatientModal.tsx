import { ClipboardList, Link2, UserPlus } from 'lucide-react'
import { conectado } from '../../data/nuvem'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface NewPatientModalProps {
  open: boolean
  onClose: () => void
}

export function NewPatientModal({ open, onClose }: NewPatientModalProps) {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/pre-cadastro`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nova paciente">
      <div className="grid gap-3">
        <Link to="/pacientes/novo" className="flex items-start gap-3 rounded-2xl p-4 text-left ring-1 ring-line ring-inset hover:bg-brand-50">
          <UserPlus className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
          <span>
            <span className="block font-bold">Cadastro presencial</span>
            <span className="block text-sm text-muted">Você preenche por etapas durante a consulta: dados, saúde, medidas, fezes e urina, saúde da mulher e rotina.</span>
          </span>
        </Link>

        <div className="rounded-2xl p-4 ring-1 ring-line ring-inset">
          <div className="flex items-start gap-3">
            <ClipboardList className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
            <div className="min-w-0">
              <p className="font-bold">Pré-cadastro pela paciente</p>
              <p className="text-sm text-muted">
                Ela responde ao questionário pré-consulta, e as respostas chegam aqui para você revisar.
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={copyLink}>
              <Link2 className="size-3.5" aria-hidden />
              {copied ? 'Link copiado' : 'Copiar link'}
            </Button>
            <Link to="/pre-cadastro" target="_blank" className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold text-brand-700 hover:underline">
              Abrir questionário
            </Link>
          </div>
          {!conectado && (
            <p className="mt-3 rounded-xl bg-warn-soft px-3 py-2 text-xs text-warn">
              Modo de teste: as respostas só chegam ao painel neste navegador. Não envie este link a pacientes até o servidor estar pronto.
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
