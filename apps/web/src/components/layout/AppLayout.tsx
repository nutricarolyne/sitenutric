import { LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { navItems } from '../../config/navigation'
import { useAuth } from '../../data/auth'
import { isNew, useDiarySeen } from '../../data/diarySeen'
import { useProfile } from '../../data/profile'
import { NutritionistData, useAppData } from '../../data/store'
import { Avatar } from '../ui/Avatar'
import { TestModeBadge } from '../ui/TestModeBadge'
import { ThemeToggle } from '../ui/ThemeToggle'
import { GlobalSearch } from './GlobalSearch'
import { mobileIconWrapClass, mobileLinkClass, mobileNavClass, sideCountClass, sideIconClass, sideLinkClass, sidebarClass, sideSectionClass, topbarClass } from './shell'
import { asset } from '../../lib/asset'

/** Painel da nutricionista. Tudo aqui dentro enxerga só os dados dela. */
export function AppLayout() {
  const { account } = useAuth()
  return (
    <NutritionistData ownerId={account?.id ?? ''}>
      <PanelFrame />
    </NutritionistData>
  )
}

function PanelFrame() {
  return (
    <div className="min-h-dvh md:pl-72">
      <Sidebar />
      <div className="mx-auto max-w-7xl px-4 pb-24 md:px-8 md:pb-10">
        <div className={topbarClass}>
          <Brand className="md:hidden" />
          <div className="hidden w-full md:block">
            <GlobalSearch />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <TestModeBadge />
            <ThemeToggle />
            <MobileProfile />
            <MobileLogout />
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

function MobileProfile() {
  const { account } = useAuth()
  const profile = useProfile(account?.id)
  return (
    <Link to="/perfil" aria-label="Meu perfil" title="Meu perfil" className="rounded-full md:hidden">
      <Avatar name={profile.fullName} />
    </Link>
  )
}

function MobileLogout() {
  const { logout } = useAuth()
  return (
    <button type="button" onClick={logout} aria-label="Sair" className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink md:hidden">
      <LogOut className="size-5" aria-hidden />
    </button>
  )
}

function Brand({ className = '' }: { className?: string }) {
  const { account } = useAuth()
  const profile = useProfile(account?.id)
  return (
    <Link to="/" className={`flex min-w-0 items-center gap-2.5 ${className}`}>
      <img src={asset('/marca/logo.png')} alt="" className="h-9 w-auto shrink-0" />
      <span className="truncate font-display text-xl font-medium text-brand-900">{profile.fullName}</span>
    </Link>
  )
}

/** Registros do diário depois da última visita à página. Some ao abrir o Diário. */
function useUnseenDiary() {
  const { account } = useAuth()
  const { mealLogs } = useAppData()
  const seenAt = useDiarySeen(account?.id ?? '')
  return mealLogs.filter((log) => isNew(log.createdAt, seenAt)).length
}

/** Grupos do menu na ordem em que aparecem. */
const sections = [...new Set(navItems.map((item) => item.section))]

function Sidebar() {
  const { account, logout } = useAuth()
  const profile = useProfile(account?.id)
  const unseen = useUnseenDiary()
  const unread = useUnreadMessages()

  return (
    <aside className={sidebarClass}>
      <Brand className="px-2 pb-7" />
      <nav aria-label="Principal" className="flex flex-1 flex-col gap-1">
        {sections.map((section, index) => (
          <div key={section} className="contents">
            <p className={sideSectionClass(index === 0)}>{section}</p>
            {navItems
              .filter((item) => item.section === section)
              .map(({ to, label, icon: Icon, comingSoon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => sideLinkClass(isActive)}>
                  <Icon className={sideIconClass} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {comingSoon && <span className="rounded-full bg-neutral-soft px-2 py-0.5 text-[10px] font-semibold text-muted">Em breve</span>}
                  {to === '/diario' && unseen > 0 && (
                    <span className={sideCountClass} aria-label={`${unseen} novos`}>
                      {unseen}
                    </span>
                  )}
                  {to === '/mensagens' && unread > 0 && (
                    <span className={sideCountClass} aria-label={`${unread} mensagens não lidas`}>
                      {unread}
                    </span>
                  )}
                </NavLink>
              ))}
          </div>
        ))}
      </nav>
      <div className="mt-4 flex items-center gap-1 rounded-2xl bg-surface p-2 shadow-card">
        <NavLink
          to="/perfil"
          title="Meu perfil"
          className={({ isActive }) => `flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 text-sm transition-colors ${isActive ? 'bg-brand-50' : 'hover:bg-brand-50'}`}
        >
          <Avatar name={profile.fullName} />
          <div className="min-w-0">
            <p className="truncate font-bold">{profile.fullName}</p>
            <p className="truncate text-xs text-muted">{['Nutricionista', profile.crn].filter(Boolean).join(' · ')}</p>
          </div>
        </NavLink>
        <button type="button" onClick={logout} aria-label="Sair" title="Sair" className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-brand-50 hover:text-ink">
          <LogOut className="size-4" aria-hidden />
        </button>
      </div>
    </aside>
  )
}

/** No celular cabem 6 itens: as seções "em breve" aparecem só no menu do computador. */
/** Mensagens das pacientes que a nutricionista ainda não leu. */
function useUnreadMessages() {
  const { messages } = useAppData()
  return messages.filter((m) => m.author === 'paciente' && !m.readAt).length
}

const mobileItems = navItems.filter((item) => !item.comingSoon)

function MobileNav() {
  const unseen = useUnseenDiary()
  const unread = useUnreadMessages()
  return (
    <nav
      aria-label="Principal"
      className={mobileNavClass}
      style={{ gridTemplateColumns: `repeat(${mobileItems.length}, minmax(0, 1fr))` }}
    >
      {mobileItems.map(({ to, label, shortLabel, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => mobileLinkClass(isActive)}
        >
          <span className={mobileIconWrapClass}>
            <Icon className="size-5" aria-hidden />
          </span>
          {shortLabel ?? label}
          {to === '/diario' && unseen > 0 && <span className="absolute top-0.5 right-[calc(50%-1.25rem)] size-2 rounded-full bg-brand-700 ring-2 ring-surface" aria-label={`${unseen} novos`} />}
          {to === '/mensagens' && unread > 0 && <span className="absolute top-0.5 right-[calc(50%-1.25rem)] size-2 rounded-full bg-brand-700 ring-2 ring-surface" aria-label={`${unread} mensagens não lidas`} />}
        </NavLink>
      ))}
    </nav>
  )
}
