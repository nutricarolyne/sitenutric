import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { conectado, entrarComGoogle, ouvirJanelaDeLogin, ouvirRetornoDoApp } from '../../data/nuvem'
import { GoogleIcon } from '../landing/ReviewCard'
import { Button } from '../ui/Button'

/**
 * Entrar (ou criar conta) com Google. Só funciona com o site ligado ao servidor.
 * No site, abre numa janela flutuante; no app, o Google não deixa entrar dentro do WebView,
 * então abre no navegador do celular e volta para o app (data/nuvem.ts → entrarComGoogleNoApp).
 */
export function SocialLogin({ verbo = 'Entrar' }: { verbo?: 'Entrar' | 'Criar conta' }) {
  const [abrindo, setAbrindo] = useState(false)

  // Erros na volta do Google (cadastros fechados, login cancelado) aparecem aqui.
  useEffect(() => {
    if (!conectado) return
    const pararJanela = ouvirJanelaDeLogin((erro) => toast.error(erro))
    const pararApp = ouvirRetornoDoApp((erro) => toast.error(erro))
    return () => {
      pararJanela()
      pararApp()
    }
  }, [])

  async function abrir() {
    if (!conectado) return void toast.info(`${verbo} com Google só funciona com o site ligado ao servidor.`)
    setAbrindo(true)
    const erro = await entrarComGoogle()
    // A janela flutuante (ou o navegador do celular) já abriu; a sessão chega sozinha quando o Google devolver.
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
