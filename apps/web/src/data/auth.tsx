import type { Account } from '@nutri/nucleo/types'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { FinishSignUpModal } from '../components/auth/FinishSignUpModal'
import * as servidor from './nuvem'
import { conectado } from './nuvem'
import { definirManterConectado, manterConectado, onOtherTabChange, readSessionItem, removeSessionItem, writeSessionItem } from './storage'
import { useAppData, useStore } from './store'

// Login. Com o Supabase ligado, a senha é conferida no servidor e a sessão é a dele.
// No modo de teste, o login organiza as telas mas não protege dados.

const SESSION_KEY = 'painel-carolyne-sessao'
/** Depois disso, a pessoa precisa entrar de novo (modo de teste). Com "manter conectado", vale MANTER_DIAS. */
const SESSION_HOURS = 12
const MANTER_DIAS = 30
const LIMITE_TIMER = 2 ** 31 - 1
export const WAITING_PATH = '/aguardando-aprovacao'
/** Primeiro acesso de quem criou a conta pelo Google: finalizar o cadastro (janela por cima da área). */
export const needsSignUpFinish = (account: Account) => account.role === 'paciente' && account.termsAccepted === false

interface Auth {
  account: Account | null
  /** Devolve a mensagem de erro, ou null se entrou. */
  login: (email: string, password: string, manter?: boolean) => Promise<string | null>
  /** false enquanto a sessão e os dados ainda estão chegando do servidor. */
  ready: boolean
  /** Entra direto com uma conta que acabou de ser criada. */
  startSession: (account: Account) => void
  logout: () => void
}

const AuthContext = createContext<Auth | null>(null)

/** Conta recusada ou bloqueada não entra, e a sessão aberta dela termina. */
const canEnter = (account: Account) => account.status !== 'recusado' && account.status !== 'bloqueado'

interface Session {
  id: string
  /** Data e hora (ISO) em que a sessão deixa de valer. */
  expiresAt: string
}

/** Sessão salva, ou null se não existir, estiver estragada ou vencida. */
function parseSession(value: string | null): Session | null {
  if (!value) return null
  try {
    const session = JSON.parse(value) as Partial<Session>
    if (typeof session.id !== 'string' || typeof session.expiresAt !== 'string') return null
    return Date.parse(session.expiresAt) > Date.now() ? (session as Session) : null
  } catch {
    return null
  }
}

function openSession(id: string): Session {
  const horas = manterConectado() ? MANTER_DIAS * 24 : SESSION_HOURS
  const session = { id, expiresAt: new Date(Date.now() + horas * 60 * 60 * 1000).toISOString() }
  writeSessionItem(SESSION_KEY, JSON.stringify(session))
  return session
}

function closeSession() {
  removeSessionItem(SESSION_KEY)
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return conectado ? <CloudAuth>{children}</CloudAuth> : <LocalAuth>{children}</LocalAuth>
}

function CloudAuth({ children }: { children: ReactNode }) {
  const { accounts } = useAppData()
  const { sessionUserId, ready } = useStore()

  const current = sessionUserId ? accounts.find((account) => account.id === sessionUserId) : undefined
  const blocked = current !== undefined && !canEnter(current)

  // Conta bloqueada não fica com a sessão aberta.
  useEffect(() => {
    if (blocked) void servidor.nuvem!.auth.signOut()
  }, [blocked])

  const value = useMemo<Auth>(
    () => ({
      account: current && !blocked ? current : null,
      ready: sessionUserId !== undefined && ready,
      login(email, password, manter = true) {
        // Antes de entrar: o Supabase grava a sessão no aparelho ou só na aba conforme esta escolha.
        definirManterConectado(manter)
        return servidor.entrar(email, password)
      },
      startSession() {
        // A sessão já foi aberta pelo cadastro no servidor.
      },
      logout() {
        void servidor.nuvem!.auth.signOut()
      },
    }),
    [current, blocked, sessionUserId, ready],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function LocalAuth({ children }: { children: ReactNode }) {
  const { accounts } = useAppData()
  const [session, setSession] = useState(() => parseSession(readSessionItem(SESSION_KEY)))

  // Entrar ou sair em outra aba vale aqui também.
  useEffect(() => onOtherTabChange(SESSION_KEY, (value) => setSession(parseSession(value))), [])

  // Fecha a sessão quando ela vence, mesmo com a página aberta.
  useEffect(() => {
    if (!session) return
    // O setTimeout não aceita mais que ~24,8 dias (2^31 ms): acima disso dispara na hora. Com a página aberta tanto tempo,
    // basta conferir de novo depois desse limite.
    const restante = Math.max(0, Date.parse(session.expiresAt) - Date.now())
    const timer = setTimeout(() => setSession(restante > LIMITE_TIMER ? parseSession(readSessionItem(SESSION_KEY)) : closeSession()), Math.min(restante, LIMITE_TIMER))
    return () => clearTimeout(timer)
  }, [session])

  const value = useMemo<Auth>(() => {
    const current = accounts.find((account) => account.id === session?.id)
    return {
      account: current && canEnter(current) ? current : null,
      ready: true,
      async login(email, password, manter = true) {
        const account = accounts.find((item) => item.email === email.trim().toLowerCase() && item.password === password)
        if (!account) return 'E-mail ou senha incorretos.'
        if (account.status === 'recusado') return 'Este cadastro não foi aprovado.'
        if (account.status === 'bloqueado') return 'Esta conta está bloqueada.'
        definirManterConectado(manter)
        setSession(openSession(account.id))
        return null
      },
      startSession(account) {
        // Conta recém-criada fica conectada, como o "manter conectado" marcado.
        definirManterConectado(true)
        setSession(openSession(account.id))
      },
      logout() {
        setSession(closeSession())
      },
    }
  }, [accounts, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth precisa estar dentro de AuthProvider')
  return context
}

export function homeFor(account: Account) {
  if (account.status === 'pendente') return WAITING_PATH
  if (account.role === 'admin') return '/admin'
  return account.role === 'nutricionista' ? '/painel' : '/minha-area'
}

/** Sem login vai para a entrada; com a conta errada ou ainda em aprovação volta para a própria área. */
export function RequireRole({ role }: { role?: Account['role'] }) {
  const { account, ready, logout } = useAuth()
  const location = useLocation()
  if (!ready) return <Loading />
  if (!account) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (account.status === 'pendente' || (role && account.role !== role)) return <Navigate to={homeFor(account)} replace />
  return (
    <>
      <Outlet />
      {needsSignUpFinish(account) && <FinishSignUpModal account={account} onLogout={logout} />}
    </>
  )
}

/** Enquanto a sessão e os dados chegam do servidor. */
export function Loading({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center gap-3 text-sm text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-brand-300 border-t-brand-700" aria-hidden />
      {label}
    </div>
  )
}
