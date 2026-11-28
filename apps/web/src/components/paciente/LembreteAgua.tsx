import { BellRing, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { horariosValidos, lerLembreteAgua, notificacoesDisponiveis, salvarLembreteAgua, type LembreteAgua } from '../../lib/notificacoes'
import { inputClass } from '../ui/Field'
import { Panel, PanelTitle } from './shared'

/**
 * Lembrete de beber água: em cada horário escolhido chega uma notificação dizendo quanto beber,
 * todos os dias, mesmo com o app fechado. O botão "Já bebi" da notificação registra a água.
 */
export function LembreteAguaPanel() {
  const [config, setConfig] = useState<LembreteAgua>(lerLembreteAgua)
  const [alterado, setAlterado] = useState(false)
  const [salvando, setSalvando] = useState(false)

  if (!notificacoesDisponiveis) {
    return (
      <Panel>
        <PanelTitle icon={BellRing} title="Lembrete para beber água" />
        <p className="text-sm text-muted">Os lembretes chegam como notificação no celular. Instale o app Nutri Carol para usar.</p>
      </Panel>
    )
  }

  function mudar(proxima: LembreteAgua) {
    setConfig(proxima)
    setAlterado(true)
  }

  async function salvar(proxima: LembreteAgua) {
    setSalvando(true)
    try {
      const ok = await salvarLembreteAgua(proxima)
      if (proxima.ligado && !ok) {
        const desligado = { ...proxima, ligado: false }
        setConfig(desligado)
        await salvarLembreteAgua(desligado)
        toast.error('Permita as notificações do Nutri Carol nas configurações do celular para receber os lembretes.')
        return
      }
      setConfig(proxima)
      setAlterado(false)
      if (proxima.ligado) {
        const n = horariosValidos(proxima).length
        if (n) toast.success(`Lembretes salvos: ${n} ${n === 1 ? 'horário' : 'horários'} por dia.`)
        else toast.info('Adicione pelo menos um horário.')
      }
    } catch {
      toast.error('Não deu para agendar os lembretes agora.')
    } finally {
      setSalvando(false)
    }
  }

  const horarios = config.horarios
  const atualizar = (i: number, campo: 'hora' | 'ml', valor: string) =>
    mudar({ ...config, horarios: horarios.map((h, j) => (j === i ? { ...h, [campo]: campo === 'ml' ? Number(valor) || 0 : valor } : h)) })

  return (
    <Panel>
      <PanelTitle
        icon={BellRing}
        title="Lembrete para beber água"
        action={
          <button
            type="button"
            role="switch"
            aria-checked={config.ligado}
            aria-label="Lembrete para beber água"
            disabled={salvando}
            onClick={() => void salvar({ ...config, ligado: !config.ligado })}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${config.ligado ? 'bg-brand-700' : 'bg-line'}`}
          >
            <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${config.ligado ? 'translate-x-5' : ''}`} />
          </button>
        }
      />
      <p className="text-sm text-muted">Escolha os horários e quanto beber em cada um. A notificação chega todo dia, mesmo com o app fechado.</p>

      <ul className="mt-4 grid gap-2">
        {horarios.map((h, i) => (
          <li key={i} className="flex items-center gap-2">
            <input type="time" value={h.hora} onChange={(e) => atualizar(i, 'hora', e.target.value)} aria-label="Horário" className={`${inputClass} min-w-0 flex-1`} />
            <div className="relative w-28 shrink-0">
              <input type="number" inputMode="numeric" min={50} max={2000} step={50} value={h.ml || ''} onChange={(e) => atualizar(i, 'ml', e.target.value)} aria-label="Quantidade em ml" className={`${inputClass} pr-9`} />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">ml</span>
            </div>
            <button type="button" onClick={() => mudar({ ...config, horarios: horarios.filter((_, j) => j !== i) })} aria-label={`Tirar o lembrete das ${h.hora}`} className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-canvas hover:text-brand-800">
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => mudar({ ...config, horarios: [...horarios, { hora: '12:00', ml: 300 }] })}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-canvas px-3 text-sm font-semibold text-brand-800 ring-1 ring-line ring-inset"
        >
          <Plus className="size-4" aria-hidden />
          Adicionar horário
        </button>
        {alterado && (
          <button type="button" disabled={salvando} onClick={() => void salvar({ ...config, ligado: true })} className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white disabled:opacity-60">
            {salvando ? 'Salvando…' : 'Salvar lembretes'}
          </button>
        )}
      </div>
    </Panel>
  )
}
