import { Activity, ExternalLink, LayoutDashboard, LogOut, Palette, Settings, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { clinic } from '../../config/clinic'
import { useAuth } from '../../data/auth'
import { TestModeBadge } from '../ui/TestModeBadge'
import { ThemeToggle } from '../ui/ThemeToggle'
import { mobileIconWrapClass, mobileLinkClass, mobileNavClass, sideIconClass, sideLinkClass, sidebarClass, sideSectionClass, topbarClass } from '../layout/shell'
import { asset } from '../../lib/asset'

const adminNav: { to: string; label: string; shortLabel?: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/admin', label: 'Visão geral', shortLabel: 'Início', icon: LayoutDashboard, end: true },
  { to: '/admin/usuarios', label: 'Usuários', icon: Users },
  { to: '/admin/aparencia', label: 'Aparência', icon: Palette },
  { to: '/admin/sistema', label: 'Funções e APIs', shortLabel: 'Sistema', icon: Activity },
  { to: '/admin/configuracoes', label: 'Configurações', shortLabel: 'Ajustes', icon: Settings },
]

function Brand({ className = '' }: { className?: string }) {
  return (
    <Link to="/admin" className={`flex items-center gap-2.5 ${className}`}>
      <img src={asset('/marca/logo.png')} alt="" className="h-9 w-auto" />
      <span className="font-display text-xl font-medium whitespace-nowrap text-brand-900">{clinic.brandName}</span>
    </Link>
  )
}

function Sidebar() {
  const { account, logout } = useAuth()

  return (
    <aside className={sidebarClass}>
      <Brand className="px-2 pb-7" />
      <nav aria-label="Administração" className="flex flex-1 flex-col gap-1">
        <p className={sideSectionClass()}>Administração</p>
        {adminNav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => sideLinkClass(isActive)}
          >
            <Icon className={sideIconClass} aria-hidden />
            <span className="flex-1">{label}</span>
          </NavLink>
        ))}
      </nav>
      <a href={asset('/')} target="_blank" rel="noreferrer" className="mb-2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-muted hover:bg-surface/60 hover:text-ink">
        <ExternalLink className="size-3.5" aria-hidden />
        Ver o site
      </a>
      <div className="flex items-center gap-1 rounded-2xl bg-surface p-2 shadow-card">
        <div className="flex min-w-0 flex-1 items-center gap-3 p-1.5 text-sm">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-900">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold">{account?.name ?? 'Administração'}</p>
            <p className="truncate text-xs text-muted">{account?.email}</p>
          </div>
        </div>
        <button type="button" onClick={logout} aria-label="Sair" title="Sair" className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-brand-50 hover:text-ink">
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </aside>
  )
}

function MobileNav() {
  return (
    <nav
      aria-label="Administração"
      className={`${mobileNavClass} grid-cols-5`}
    >
      {adminNav.map(({ to, label, shortLabel, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => mobileLinkClass(isActive)}
        >
          <span className={mobileIconWrapClass}>
            <Icon className="size-5" aria-hidden />
          </span>
          {shortLabel ?? label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Moldura do painel do admin: menu lateral no computador e barra embaixo no celular. */
export function AdminLayout() {
  const { logout } = useAuth()
  return (
    <div className="min-h-dvh md:pl-72">
      <Sidebar />
      <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8 md:pb-10">
        <div className={topbarClass}>
          <Brand className="md:hidden" />
          <span className="hidden items-center gap-1.5 text-sm font-semibold text-muted md:inline-flex">
            <ShieldCheck className="size-4" aria-hidden />
            Administração
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <TestModeBadge />
            <ThemeToggle />
            <button type="button" onClick={logout} aria-label="Sair" className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink md:hidden">
              <LogOut className="size-5" aria-hidden />
            </button>
          </div>
        </div>
        <main>
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
