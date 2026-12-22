// Ilustrações da hidratação (sem emoji): copos de vidro e garrafinha, com a água em degradê,
// brilho do vidro e a superfície da água. A água é recortada pelo formato do próprio recipiente.
import { useId } from 'react'

export type Recipiente = 'copo-pequeno' | 'copo' | 'copo-grande' | 'garrafa'

interface Forma {
  /** Contorno do recipiente numa caixa 48 x 48. */
  corpo: string
  /** Topo e fundo do espaço da água. */
  topo: number
  fundo: number
  /** Borda de cima (elipse do vidro): centro x, y e raio horizontal. */
  borda?: [number, number, number]
}

const formas: Record<Recipiente, Forma> = {
  'copo-pequeno': { corpo: 'M14 17 H34 L31.6 40.5 Q31.3 43 28.8 43 H19.2 Q16.7 43 16.4 40.5 Z', topo: 19, fundo: 43, borda: [24, 17, 10] },
  copo: { corpo: 'M12 9 H36 L33.2 40.8 Q32.9 43.5 30.2 43.5 H17.8 Q15.1 43.5 14.8 40.8 Z', topo: 11, fundo: 43.5, borda: [24, 9, 12] },
  'copo-grande': { corpo: 'M10 5 H38 L34.8 41.5 Q34.5 44.5 31.5 44.5 H16.5 Q13.5 44.5 13.2 41.5 Z', topo: 7, fundo: 44.5, borda: [24, 5, 14] },
  garrafa: { corpo: 'M20 9.5 H28 V11.5 Q28 13 30 14.5 Q34.5 17.5 34.5 23 V41 Q34.5 45 30.5 45 H17.5 Q13.5 45 13.5 41 V23 Q13.5 17.5 18 14.5 Q20 13 20 11.5 Z', topo: 15, fundo: 45 },
}

function Gradientes({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-agua`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b9e2f8" />
        <stop offset="1" stopColor="#4fa3d9" />
      </linearGradient>
      <linearGradient id={`${id}-vidro`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style={{ stopColor: 'var(--vidro-1)' }} />
        <stop offset=".5" style={{ stopColor: 'var(--vidro-2)' }} />
        <stop offset="1" style={{ stopColor: 'var(--vidro-3)' }} />
      </linearGradient>
    </defs>
  )
}

/** Copo ou garrafa com um pouco de água, para os botões de quantidade. */
export function DesenhoRecipiente({ tipo, nivel = 0.62, className = '' }: { tipo: Recipiente; nivel?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const f = formas[tipo]
  const y = f.fundo - (f.fundo - f.topo) * Math.max(0, Math.min(1, nivel))
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none">
      <Gradientes id={id} />
      <clipPath id={`${id}-recorte`}>
        <path d={f.corpo} />
      </clipPath>
      <path d={f.corpo} fill={`url(#${id}-vidro)`} />
      <g clipPath={`url(#${id}-recorte)`}>
        <rect x="0" y={y} width="48" height="48" fill={`url(#${id}-agua)`} />
        <ellipse cx="24" cy={y} rx="16" ry="1.6" fill="#d9f0fc" />
        <rect x={tipo === 'garrafa' ? 16.5 : 15.5} y={f.topo + 2} width="2.4" height={f.fundo - f.topo - 6} rx="1.2" fill="#ffffff" opacity=".7" />
      </g>
      <path d={f.corpo} stroke="#8fbfdd" strokeWidth="1.4" strokeLinejoin="round" />
      {f.borda && <ellipse cx={f.borda[0]} cy={f.borda[1]} rx={f.borda[2]} ry="1.6" style={{ fill: 'var(--vidro-borda)' }} stroke="#8fbfdd" strokeWidth="1.2" />}
      {tipo === 'garrafa' && (
        <>
          <rect x="18.5" y="3.5" width="11" height="6.5" rx="2" fill="#a14d5a" />
          <rect x="18.5" y="7" width="11" height="1.2" fill="#6f3340" opacity=".5" />
          <rect x="13.5" y="27" width="21" height="7" fill="#fbeee9" opacity=".9" />
          <path d="M20 30.5 Q22 28.6 24 30.5 T28 30.5" stroke="#a14d5a" strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** Copo grande que enche conforme a água do dia. `nivel` vai de 0 a 1. */
export function CopoDoDia({ nivel, className = '' }: { nivel: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  const n = Math.max(0, Math.min(1, nivel))
  const topo = 16
  const fundo = 114
  const y = fundo - (fundo - topo) * n
  const corpo = 'M12 10 H108 L97.5 108 Q96.6 117 87.5 117 H32.5 Q23.4 117 22.5 108 Z'
  return (
    <svg viewBox="0 0 120 124" className={className} aria-hidden fill="none">
      <Gradientes id={id} />
      <clipPath id={`${id}-recorte`}>
        <path d={corpo} />
      </clipPath>
      <path d={corpo} fill={`url(#${id}-vidro)`} />
      <g clipPath={`url(#${id}-recorte)`}>
        <g style={{ transform: `translateY(${y}px)`, transition: 'transform 700ms cubic-bezier(.2,.8,.2,1)' }}>
          <path d="M-60 0 Q-45 -5 -30 0 T0 0 T30 0 T60 0 T90 0 T120 0 T150 0 T180 0 V130 H-60 Z" fill={`url(#${id}-agua)`} className="agua-onda" />
          <path d="M-60 0 Q-45 -5 -30 0 T0 0 T30 0 T60 0 T90 0 T120 0 T150 0 T180 0" stroke="#e1f4fe" strokeWidth="2" className="agua-onda" />
          <circle cx="46" cy="30" r="2.6" fill="#ffffff" opacity=".6" />
          <circle cx="72" cy="52" r="1.9" fill="#ffffff" opacity=".55" />
          <circle cx="60" cy="18" r="1.4" fill="#ffffff" opacity=".7" />
        </g>
        <rect x="28" y="20" width="6" height="84" rx="3" fill="#ffffff" opacity=".55" transform="rotate(-5 31 62)" />
      </g>
      <path d={corpo} stroke="#8fbfdd" strokeWidth="2.4" strokeLinejoin="round" />
      <ellipse cx="60" cy="10" rx="48" ry="4" style={{ fill: 'var(--vidro-borda)' }} stroke="#8fbfdd" strokeWidth="2.2" />
    </svg>
  )
}
