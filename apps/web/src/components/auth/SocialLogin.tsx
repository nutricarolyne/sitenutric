import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { conectado, entrarComGoogle, ouvirJanelaDeLogin } from '../../data/nuvem'
import { noApp } from '../../lib/nativo'
import { GoogleIcon } from '../landing/ReviewCard'
import { Button } from '../ui/Button'

/**
 * Entrar (ou criar conta) com Google. Só no site ligado ao servidor: o Google não deixa
 * fazer login dentro do app (WebView), então lá o botão não aparece.
 */
export function SocialLogin({ verbo = 'Entrar' }: { verbo?: 'Entrar' | 'Criar conta' }) {
  const [abrindo, setAbrindo] = useState(false)

  // Erro na janela do Google (cadastros fechados, login cancelado) aparece aqui no site.
  useEffect(() => (conectado ? ouvirJanelaDeLogin((erro) => toast.error(erro)) : undefined), [])

  if (noApp) return null

  async function abrir() {
    if (!conectado) return void toast.info(`${verbo} com Google só funciona com o site ligado ao servidor.`)
    setAbrindo(true)
    const erro = await entrarComGoogle()
    // A janela flutuante já abriu (ou a página foi para o Google, se o navegador bloqueou a janela).
    setAbrindo(false)
    if (erro) toast.error(erro)
  }

  return (
    <Button variant="secondary" className="w-full" disabled={abrindo} onClick={() => void abrir()}>
      <GoogleIcon className="size-4" />
      {abrindo ? 'Abrindo…' : `${verbo} com Google`}
    </Button>
  )
}
