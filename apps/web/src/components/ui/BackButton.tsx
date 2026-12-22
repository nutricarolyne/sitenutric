import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router'

/** true quando há uma tela anterior do próprio site no histórico (o React Router guarda a posição em history.state.idx). */
const temTelaAnterior = () => ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0

/**
 * Voltar: leva para a tela de onde a pessoa veio. Se ela abriu esta tela direto (link, app recém-aberto),
 * vai para `fallback`; com `fallback` null, o botão nem aparece (não há para onde voltar).
 */
export function BackButton({ fallback, label = 'Voltar', className = '' }: { fallback: string | null; label?: string; className?: string }) {
  const navigate = useNavigate()
  const anterior = temTelaAnterior()
  if (!anterior && fallback === null) return null

  return (
    <button
      type="button"
      onClick={() => (anterior ? navigate(-1) : navigate(fallback!))}
      className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-900 ${className}`}
    >
      <ArrowLeft className="size-4" aria-hidden />
      {label}
    </button>
  )
}
