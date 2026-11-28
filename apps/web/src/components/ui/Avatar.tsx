function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const palette = [
  'bg-lime-soft text-lime-ink',
  'bg-sky-soft text-sky-ink',
  'bg-peach-soft text-peach-ink',
  'bg-lilac-soft text-lilac-ink',
  'bg-brand-100 text-brand-900',
]

// A mesma pessoa mantém sempre a mesma cor.
function colorFor(name: string) {
  const sum = [...name].reduce((total, char) => total + char.charCodeAt(0), 0)
  return palette[sum % palette.length]
}

export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${colorFor(name)} ${
        large ? 'size-18 text-xl' : 'size-10 text-xs'
      }`}
    >
      {initials(name)}
    </span>
  )
}
