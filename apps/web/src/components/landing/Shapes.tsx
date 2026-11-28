// Formas orgânicas do papel timbrado da Carolyne: mancha, traço dourado e folha.

export function Blob({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M46 22c26-18 62-20 91-8 29 11 53 37 58 67 5 31-10 61-33 83-23 21-55 34-86 28-31-5-59-30-69-60C-3 103 20 40 46 22z"
      />
    </svg>
  )
}

export function GoldLine({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden className={className}>
      <path
        stroke="currentColor"
        strokeWidth="0.8"
        d="M38 30c28-20 66-22 97-9 30 13 55 40 58 72 3 32-15 62-40 82-25 19-59 28-90 19C32 185 8 157 4 125-1 90 12 48 38 30z"
      />
    </svg>
  )
}

export function Leaf({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 160" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden className={className}>
      <path d="M12 156C30 112 44 66 58 8" />
      {[
        [30, 124, -30],
        [38, 94, -35],
        [47, 64, -40],
        [54, 36, -45],
        [6, 116, 40],
        [18, 88, 40],
        [28, 58, 40],
        [38, 30, 40],
      ].map(([x, y, angle]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="13" ry="5" transform={`rotate(${angle} ${x} ${y})`} />
      ))}
    </svg>
  )
}
