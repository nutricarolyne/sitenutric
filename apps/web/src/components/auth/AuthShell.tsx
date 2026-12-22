import { textoDaVersao } from '../../lib/atualizacao'
import { MotionConfig } from 'framer-motion'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { clinic } from '../../config/clinic'
import { LoginShowcase } from '../landing/LoginShowcase'
import { LegalButton } from '../legal/LegalModal'
import { BackButton } from '../ui/BackButton'
import { ThemeToggle } from '../ui/ThemeToggle'
import { asset } from '../../lib/asset'
import { conectado } from '../../data/nuvem'
import { noApp } from '../../lib/nativo'

interface AuthShellProps {
  title: string
  /** Para onde o Voltar leva quando não há tela anterior (a página foi aberta direto). */
  backTo: string
  children: ReactNode
  /** Links e avisos abaixo do cartão. */
  footer?: ReactNode
}

/**
 * Moldura das telas de login e de criação de conta.
 * No celular os espaços são mais curtos, para a tela de login caber inteira sem rolar.
 */
export function AuthShell({ title, backTo, children, footer }: AuthShellProps) {
  // No app não existe a página principal: "/" abre o próprio login, então ali o Voltar só aparece se houver tela anterior.
  const fallback = noApp && backTo === '/' ? null : backTo

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-dvh">
        <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 pt-[calc(3.25rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pt-[calc(4rem+env(safe-area-inset-top))] sm:pb-8">
          <BackButton fallback={fallback} className="absolute top-[calc(0.5rem+env(safe-area-inset-top))] left-3 sm:top-[calc(0.75rem+env(safe-area-inset-top))]" />
          <ThemeToggle className="absolute top-[calc(0.5rem+env(safe-area-inset-top))] right-3 sm:top-[calc(0.75rem+env(safe-area-inset-top))]" />

          <Link to="/" className="mb-4 flex flex-col items-center text-center sm:mb-5">
            <img src={asset('/marca/logo.png')} alt="" className="w-20 sm:w-28" />
            <span className="mt-1.5 font-display text-2xl font-medium text-brand-900 sm:mt-2">{clinic.fullName}</span>
          </Link>
          <p className="-mt-3 mb-4 text-xs text-muted sm:mb-5">{textoDaVersao()}</p>

          <div className="w-full max-w-md rounded-2xl bg-surface p-5 shadow-card ring-1 ring-line ring-inset sm:p-6">
            <h1 className="border-b border-line pb-3 text-2xl font-medium tracking-tight sm:pb-4">{title}</h1>
            {children}
          </div>

          {footer}
          {!conectado && <p className="mt-4 rounded-xl bg-warn-soft px-3 py-1.5 text-center text-xs text-warn sm:mt-5">Modo de teste: use apenas dados fictícios.</p>}
          <footer className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted sm:mt-6">
            <span>© {clinic.fullName}</span>
            <LegalButton doc="termos" className="hover:text-ink hover:underline">
              Termos
            </LegalButton>
            <LegalButton doc="privacidade" className="hover:text-ink hover:underline">
              Privacidade
            </LegalButton>
          </footer>
        </main>

        <LoginShowcase />
      </div>
    </MotionConfig>
  )
}
