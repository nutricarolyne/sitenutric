import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { conectado, entrarCom, ouvirJanelaDeLogin, PROVEDORES_LIGADOS, type Provedor } from '../../data/nuvem'
import { noApp } from '../../lib/nativo'
import { GoogleIcon } from '../landing/ReviewCard'
import { Button } from '../ui/Button'

function AppleIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}

const provedores: { id: Provedor; nome: string; icon: ReactNode }[] = [
  { id: 'google', nome: 'Google', icon: <GoogleIcon className="size-4" /> },
  { id: 'apple', nome: 'Apple', icon: <AppleIcon className="size-4" /> },
]

/**
 * Entrar (ou criar conta) com Google e Apple. Só no site ligado ao servidor: o Google não deixa
 * fazer login dentro do app (WebView), então lá os botões não aparecem.
 */
export function SocialLogin({ verbo = 'Entrar' }: { verbo?: 'Entrar' | 'Criar conta' }) {
  const [abrindo, setAbrindo] = useState<Provedor | null>(null)

  // Erro na janela do Google/Apple (cadastros fechados, login cancelado) aparece aqui no site.
  useEffect(() => (conectado ? ouvirJanelaDeLogin((erro) => toast.error(erro)) : undefined), [])

  if (noApp) return null

  async function abrir(provedor: Provedor, nome: string) {
    if (!conectado || !PROVEDORES_LIGADOS[provedor]) return void toast.info(`${verbo} com ${nome} estará disponível em breve.`)
    setAbrindo(provedor)
    const erro = await entrarCom(provedor)
    // A janela flutuante já abriu (ou a página foi para o Google, se o navegador bloqueou a janela).
    setAbrindo(null)
    if (erro) toast.error(erro)
  }

  return (
    <div className="grid gap-3">
      {provedores.map(({ id, nome, icon }) => (
        <Button key={id} variant="secondary" className="w-full" disabled={abrindo !== null} onClick={() => void abrir(id, nome)}>
          {icon}
          {abrindo === id ? 'Abrindo…' : `${verbo} com ${nome}`}
        </Button>
      ))}
    </div>
  )
}
