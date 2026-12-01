import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { asset } from '../../lib/asset'
import { ThemeToggle } from '../ui/ThemeToggle'

/** Moldura das páginas de leitura (termos e privacidade): texto largo e fácil de ler, com o caminho de volta ao site. */
export function LegalPage({ title, updatedAt, children }: { title: string; updatedAt: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <Link to="/" className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-900">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar ao site
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto grid max-w-3xl gap-8 px-4 py-10 text-[0.95rem] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">
        <div className="flex items-center gap-4">
          <img src={asset('/marca/logo.png')} alt="" className="w-16" />
          <div>
            <h1 className="font-display text-4xl font-medium tracking-tight text-brand-900">{title}</h1>
            <p className="mt-1 text-sm text-muted">Atualizado em {updatedAt}</p>
          </div>
        </div>
        {children}
        <nav className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-sm">
          <Link to="/termos" className="font-semibold text-brand-700 hover:underline">
            Termos e condições
          </Link>
          <Link to="/privacidade" className="font-semibold text-brand-700 hover:underline">
            Política de privacidade
          </Link>
        </nav>
      </main>
    </div>
  )
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl font-medium text-brand-900">{title}</h2>
      {children}
    </section>
  )
}
