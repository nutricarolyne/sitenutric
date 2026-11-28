// Desenhos da hidratação: copos e garrafa no mesmo traço dos ícones do app (sem emoji).
// A água é desenhada por dentro, na altura do nível, recortada pelo próprio recipiente.
import { useId } from 'react'

export type Recipiente = 'copo-pequeno' | 'copo' | 'copo-grande' | 'garrafa'

// Contorno de cada recipiente numa caixa 48 x 48.
const contornos: Record<Recipiente, string> = {
  'copo-pequeno': 'M15 18 H33 L31 40 Q30.8 42 28.8 42 H19.2 Q17.2 42 17 40 Z',
  copo: 'M13 10 H35 L32.5 40 Q32.3 42.5 29.8 42.5 H18.2 Q15.7 42.5 15.5 40 Z',
  'copo-grande': 'M11 6 H37 L34 41 Q33.8 44 30.8 44 H17.2 Q14.2 44 14 41 Z',
  garrafa: 'M20.5 4 H27.5 V9 Q27.5 11 29.5 12.5 Q34 15.5 34 21 V41 Q34 44.5 30.5 44.5 H17.5 Q14 44.5 14 41 V21 Q14 15.5 18.5 12.5 Q20.5 11 20.5 9 Z',
}
// Altura útil (topo e fundo do líquido) de cada recipiente.
const alturas: Record<Recipiente, [number, number]> = {
  'copo-pequeno': [20, 42],
  copo: [12, 42.5],
  'copo-grande': [8, 44],
  garrafa: [14, 44.5],
}

/** Copo ou garrafa com um pouco de água, para os botões de quantidade. */
export function DesenhoRecipiente({ tipo, nivel = 0.6, className = '' }: { tipo: Recipiente; nivel?: number; className?: string }) {
  const id = useId()
  const [topo, fundo] = alturas[tipo]
  const y = fundo - (fundo - topo) * Math.max(0, Math.min(1, nivel))
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none">
      <defs>
        <clipPath id={id}>
          <path d={contornos[tipo]} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x="0" y={y} width="48" height="48" className="fill-sky-300/70" />
        <path d={`M0 ${y} Q12 ${y - 1.6} 24 ${y} T48 ${y} V${y + 2} H0 Z`} className="fill-sky-200/80" />
      </g>
      <path d={contornos[tipo]} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {tipo === 'garrafa' && <path d="M19.5 4 H28.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  )
}

/** Copo grande que enche conforme a água do dia. `nivel` vai de 0 a 1. */
export function CopoDoDia({ nivel, className = '' }: { nivel: number; className?: string }) {
  const id = useId()
  const n = Math.max(0, Math.min(1, nivel))
  const topo = 14
  const fundo = 112
  const y = fundo - (fundo - topo) * n
  const corpo = 'M14 8 H106 L96 108 Q95 116 87 116 H33 Q25 116 24 108 Z'
  return (
    <svg viewBox="0 0 120 124" className={className} aria-hidden fill="none">
      <defs>
        <clipPath id={id}>
          <path d={corpo} />
        </clipPath>
        <linearGradient id={`${id}-agua`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd3f0" />
          <stop offset="1" stopColor="#5aa9d6" />
        </linearGradient>
      </defs>
      <path d={corpo} className="fill-brand-50" />
      <g clipPath={`url(#${id})`}>
        <g style={{ transform: `translateY(${y}px)`, transition: 'transform 600ms cubic-bezier(.2,.8,.2,1)' }}>
          <path d="M-60 0 Q-45 -5 -30 0 T0 0 T30 0 T60 0 T90 0 T120 0 T150 0 T180 0 V130 H-60 Z" fill={`url(#${id}-agua)`} className="agua-onda" />
          <circle cx="44" cy="40" r="2.4" fill="#ffffff" opacity=".55" />
          <circle cx="70" cy="62" r="1.8" fill="#ffffff" opacity=".5" />
          <circle cx="58" cy="24" r="1.4" fill="#ffffff" opacity=".6" />
        </g>
      </g>
      <path d={corpo} stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 22 L36 98" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity=".45" />
    </svg>
  )
}
