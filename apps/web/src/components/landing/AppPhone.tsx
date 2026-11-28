// Celular desenhado com a área da paciente, para a seção "Baixe o app" e a página de instalação.
import { CalendarDays, Camera, House, Salad, TrendingUp } from 'lucide-react'
import { clinic } from '../../config/clinic'
import { asset } from '../../lib/asset'

const tabs = [
  { label: 'Início', icon: House },
  { label: 'Dieta', icon: Salad },
  { label: 'Diário', icon: Camera },
  { label: 'Evolução', icon: TrendingUp },
]

/** Barras do gráfico de peso, só para ilustrar. */
const bars = [78, 70, 64, 58, 52, 46]

export function AppPhone({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`relative mx-auto w-60 rounded-[2.6rem] bg-ink p-2.5 shadow-[0_30px_60px_-20px_rgb(51_38_42/0.45)] ${className}`}>
      <div className="relative overflow-hidden rounded-[2.1rem] bg-canvas">
        {/* Recorte da câmera. */}
        <span className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />

        <div className="flex items-center gap-1.5 px-4 pt-9 pb-2">
          <img src={asset('/marca/logo.png')} alt="" className="h-4 w-auto" />
          <span className="font-display text-[11px] text-brand-900">{clinic.fullName}</span>
        </div>

        <div className="px-3">
          <div className="relative overflow-hidden rounded-2xl bg-linear-135 from-fill to-fill-hover p-3.5 text-white">
            <span className="absolute -top-8 -right-6 size-20 rounded-full bg-white/10" />
            <p className="font-display text-lg leading-tight">Olá, Ana!</p>
            <p className="mt-0.5 text-[9px] text-white/80">Seu espaço de acompanhamento</p>
            <p className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[9px] font-semibold">
              <CalendarDays className="size-2.5" />
              Próxima consulta: sex, 08:30
            </p>
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-0.5 rounded-xl bg-surface p-1 shadow-card">
            {tabs.map(({ label, icon: Icon }, index) => (
              <span key={label} className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[8px] font-semibold ${index === 0 ? 'bg-brand-100 text-brand-900' : 'text-muted'}`}>
                <Icon className="size-3" />
                {label}
              </span>
            ))}
          </div>

          <div className="mt-2.5 rounded-xl bg-surface p-3 shadow-card">
            <p className="flex items-center gap-1.5 text-[10px] font-bold">
              <span className="inline-flex size-4 items-center justify-center rounded bg-brand-50 text-brand-700">
                <Salad className="size-2.5" />
              </span>
              Minha dieta
            </p>
            <div className="mt-2 grid gap-1">
              {['Café da manhã', 'Almoço', 'Lanche'].map((meal) => (
                <span key={meal} className="flex items-center justify-between rounded-md bg-canvas px-2 py-1 text-[8px]">
                  {meal}
                  <span className="size-1.5 rounded-full bg-sage" />
                </span>
              ))}
            </div>
          </div>

          <div className="mt-2.5 mb-4 rounded-xl bg-surface p-3 shadow-card">
            <p className="flex items-center gap-1.5 text-[10px] font-bold">
              <span className="inline-flex size-4 items-center justify-center rounded bg-brand-50 text-brand-700">
                <TrendingUp className="size-2.5" />
              </span>
              Evolução
            </p>
            <div className="mt-2 flex h-12 items-end gap-1.5">
              {bars.map((height, index) => (
                <span key={index} className="flex-1 rounded-t bg-brand-300" style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
