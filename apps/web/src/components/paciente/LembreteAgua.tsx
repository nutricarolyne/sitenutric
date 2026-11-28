import { BellRing } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { horariosDeAgua, lerLembreteAgua, notificacoesDisponiveis, salvarLembreteAgua, type LembreteAgua } from '../../lib/notificacoes'
import { inputClass } from '../ui/Field'
import { Panel, PanelTitle } from './shared'

const intervalos = [
  { min: 60, label: '1 h' },
  { min: 90, label: '1 h 30' },
  { min: 120, label: '2 h' },
  { min: 180, label: '3 h' },
]

/** Lembrete de beber água: notificação no celular de tempos em tempos, entre dois horários. */
export function LembreteAguaPanel() {
  const [config, setConfig] = useState<LembreteAgua>(lerLembreteAgua)
  const [salvando, setSalvando] = useState(false)

  if (!notificacoesDisponiveis) {
    return (
      <Panel>
        <PanelTitle icon={BellRing} title="Lembrete para beber água" />
        <p className="text-sm text-muted">Os lembretes chegam como notificação no celular. Instale o app Nutri Carol para ligar.</p>
      </Panel>
    )
  }

  async function aplicar(proxima: LembreteAgua) {
    setConfig(proxima)
    setSalvando(true)
    try {
      const ok = await salvarLembreteAgua(proxima)
      if (proxima.ligado && !ok) {
        setConfig({ ...proxima, ligado: false })
        await salvarLembreteAgua({ ...proxima, ligado: false })
        toast.error('Permita as notificações do Nutri Carol nas configurações do celular para receber os lembretes.')
      } else if (proxima.ligado) {
        const proximo = horariosDeAgua(proxima)[0]
        toast.success(proximo ? `Lembretes ligados. O próximo é às ${proximo.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : 'Lembretes ligados.')
      }
    } catch {
      toast.error('Não deu para agendar os lembretes agora.')
    } finally {
      setSalvando(false)
    }
  }

  const invalido = config.fim <= config.inicio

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
            onClick={() => void aplicar({ ...config, ligado: !config.ligado })}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${config.ligado ? 'bg-brand-700' : 'bg-line'}`}
          >
            <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${config.ligado ? 'translate-x-5' : ''}`} />
          </button>
        }
      />
      <p className="text-sm text-muted">Uma notificação no celular para lembrar de beber água, mesmo com o app fechado.</p>

      <div className={`mt-4 grid gap-3 ${config.ligado ? '' : 'opacity-60'}`}>
        <div>
          <p className="mb-1.5 text-sm font-semibold">A cada</p>
          <div className="grid grid-cols-4 gap-2">
            {intervalos.map((i) => (
              <button
                key={i.min}
                type="button"
                disabled={salvando}
                aria-pressed={config.intervalo === i.min}
                onClick={() => void aplicar({ ...config, intervalo: i.min })}
                className={`h-10 cursor-pointer rounded-xl text-sm font-semibold ring-inset ${config.intervalo === i.min ? 'bg-brand-50 text-brand-800 ring-2 ring-brand-700' : 'bg-canvas ring-1 ring-line'}`}
              >
                {i.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="min-w-0">
            <span className="mb-1.5 block text-sm font-semibold">Das</span>
            <input type="time" value={config.inicio} onChange={(e) => setConfig({ ...config, inicio: e.target.value })} onBlur={() => !invalido && void aplicar(config)} className={`${inputClass} min-w-0`} />
          </label>
          <label className="min-w-0">
            <span className="mb-1.5 block text-sm font-semibold">Até</span>
            <input type="time" value={config.fim} onChange={(e) => setConfig({ ...config, fim: e.target.value })} onBlur={() => !invalido && void aplicar(config)} className={`${inputClass} min-w-0`} />
          </label>
        </div>
        {invalido && <p className="text-sm text-danger">O horário final precisa ser depois do inicial.</p>}
      </div>
    </Panel>
  )
}
