import { Link } from 'react-router'
import { conectado } from '../../data/nuvem'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

/** Termos e condições do cadastro (criar conta e primeiro acesso pelo Google ou pela Apple). */
export function TermsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Termos e condições">
      {/* O texto definitivo depende da Carolyne e de revisão jurídica. */}
      <div className="grid gap-3 text-sm text-muted">
        <p>O texto dos termos e condições ainda será definido.</p>
        <p>
          Como os seus dados são tratados está na{' '}
          <Link to="/privacidade" target="_blank" className="font-semibold text-brand-700 underline">
            política de privacidade
          </Link>
          .
        </p>
        {!conectado && <p>Enquanto o site estiver em modo de teste, use apenas dados fictícios.</p>}
      </div>
      <Button className="mt-5 w-full" onClick={onClose}>
        Entendi
      </Button>
    </Modal>
  )
}
