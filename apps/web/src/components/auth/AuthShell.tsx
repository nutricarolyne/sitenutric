import { textoDaVersao } from '../../lib/atualizacao'
import { MotionConfig } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { clinic } from '../../config/clinic'
import { LoginShowcase } from '../landing/LoginShowcase'
import { ThemeToggle } from '../ui/ThemeToggle'
import { asset } from '../../lib/asset'
import { conectado } from '../../data/nuvem'

interface AuthShellProps {
  title: string
  backTo: string
  children: ReactNode
  /** Links e avisos abaixo do cartão. */
  footer?: ReactNode
}

/** Moldura das telas de login e de criação de conta. */
export function AuthShell({ title, backTo, children, footer }: AuthShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh">
        <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 pt-[calc(4rem+env(safe-area-inset-top))] pb-8">
          <Link to={backTo} className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] left-3 inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-900">
            <ArrowLeft className="size-4" aria-hidden />
            Voltar
          </Link>
          <ThemeToggle className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3" />

          <Link to="/" className="mb-5 flex flex-col items-center text-center">
            <img src={asset('/marca/logo.png')} alt="" className="w-28" />
            <span className="mt-2 font-display text-2xl font-medium text-brand-900">{clinic.fullName}</span>
          </Link>
          <p className="-mt-3 mb-5 text-xs text-muted">{textoDaVersao()}</p>

          <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-card ring-1 ring-line ring-inset">
            <h1 className="border-b border-line pb-4 text-2xl font-medium tracking-tight">{title}</h1>
            {children}
          </div>

          {footer}
          {!conectado && <p className="mt-5 rounded-xl bg-warn-soft px-3 py-2 text-center text-xs text-warn">Modo de teste: use apenas dados fictícios.</p>}
          <footer className="mt-6 text-xs text-muted">
            © {clinic.fullName}
          </footer>
        </main>

        <LoginShowcase />
      </div>
    </MotionConfig>
  )
}
