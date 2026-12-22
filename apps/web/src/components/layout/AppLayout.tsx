import { LayoutGrid, LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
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

// No celular, o perfil e o Sair ficam na folha "Mais" da barra de baixo, para o nome caber no topo.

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

const visiveis = navItems.filter((item) => !item.comingSoon)
const mobileItems = visiveis.filter((item) => item.mobile)
const maisItems = visiveis.filter((item) => !item.mobile)

/** Barra de baixo do celular: 4 atalhos e o "Mais", que abre o resto do menu numa folha. */
function MobileNav() {
  const unseen = useUnseenDiary()
  const unread = useUnreadMessages()
  const { pathname } = useLocation()
  const [maisAberto, setMaisAberto] = useState(false)
  // Fecha a folha ao trocar de tela (tocar num item dela navega).
  useEffect(() => setMaisAberto(false), [pathname])
  const noMais = maisItems.some(({ to }) => pathname === to || pathname.startsWith(`${to}/`)) || pathname === '/perfil'
  const ponto = 'absolute top-0.5 right-[calc(50%-1.25rem)] size-2 rounded-full bg-brand-700 ring-2 ring-surface'
  return (
    <>
      <nav aria-label="Principal" className={mobileNavClass} style={{ gridTemplateColumns: `repeat(${mobileItems.length + 1}, minmax(0, 1fr))` }}>
        {mobileItems.map(({ to, label, shortLabel, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => mobileLinkClass(isActive)}>
            <span className={mobileIconWrapClass}>
              <Icon className="size-5" aria-hidden />
            </span>
            {shortLabel ?? label}
            {to === '/mensagens' && unread > 0 && <span className={ponto} aria-label={`${unread} mensagens não lidas`} />}
          </NavLink>
        ))}
        <button type="button" onClick={() => setMaisAberto(true)} aria-haspopup="dialog" className={`${mobileLinkClass(noMais)} cursor-pointer`}>
          <span className={mobileIconWrapClass}>
            <LayoutGrid className="size-5" aria-hidden />
          </span>
          Mais
          {unseen > 0 && <span className={ponto} aria-label={`${unseen} registros novos no diário`} />}
        </button>
      </nav>
      {maisAberto && <FolhaMais unseen={unseen} aoFechar={() => setMaisAberto(false)} />}
    </>
  )
}

/** O resto do menu do celular, numa folha que sobe de baixo (<dialog>: foco preso e Esc fecha). */
function FolhaMais({ unseen, aoFechar }: { unseen: number; aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { logout } = useAuth()
  useEffect(() => {
    const dialogo = ref.current
    if (dialogo && !dialogo.open) dialogo.showModal()
    return () => dialogo?.close()
  }, [])
  const item = (ativo: boolean) =>
    `relative flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3 text-xs font-semibold ring-1 ring-inset ${ativo ? 'bg-brand-50 text-brand-900 ring-brand-300' : 'text-ink ring-line hover:bg-brand-50'}`
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        aoFechar()
      }}
      aria-label="Mais opções do menu"
      className="m-0 h-dvh max-h-none w-full max-w-none items-end bg-transparent p-0 text-ink backdrop:bg-transparent open:flex md:hidden"
    >
      <button type="button" aria-label="Fechar" tabIndex={-1} onClick={aoFechar} className="absolute inset-0 cursor-default bg-black/45" />
      <div className="relative w-full rounded-t-[2rem] bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-card">
        <span aria-hidden className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-line" />
        <div className="grid grid-cols-3 gap-2">
          {maisItems.map(({ to, label, shortLabel, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => item(isActive)}>
              <Icon className="size-5 text-brand-700" aria-hidden />
              {shortLabel ?? label}
              {to === '/diario' && unseen > 0 && <span className="absolute top-2 right-2 inline-flex min-w-5 items-center justify-center rounded-full bg-fill px-1.5 text-[10px] leading-5 font-bold text-white">{unseen}</span>}
            </NavLink>
          ))}
          <NavLink to="/perfil" className={({ isActive }) => item(isActive)}>
            <UserRound className="size-5 text-brand-700" aria-hidden />
            Meu perfil
          </NavLink>
        </div>
        <button type="button" onClick={() => void logout()} className="mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl text-sm font-bold text-danger hover:bg-danger-soft">
          <LogOut className="size-4" aria-hidden />
          Sair da conta
        </button>
      </div>
    </dialog>
  )
}
