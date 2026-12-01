import { Star } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Avatar } from '../ui/Avatar'
import { Card } from '../ui/Card'

export function GoogleIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.500h6.500a5.500 5.500 0 0 1-2.400 3.600v3h3.800c2.300-2.100 3.600-5.200 3.600-8.800z" />
      <path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3c-1.100.7-2.500 1.200-4.100 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800l4-3.100z" />
      <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.900 3.600-4.900 6.700-4.900z" />
    </svg>
  )
}

/** Texto do botão com o total, por exemplo "Ver todas as 5 avaliações no Google". */
export function reviewsButtonLabel(count?: number) {
  if (!count) return 'Ver avaliações no Google'
  return count === 1 ? 'Ver a avaliação no Google' : `Ver todas as ${count} avaliações no Google`
}

interface GoogleReviewsButtonProps {
  href: string
  label?: string
  rating?: string
  /** Dentro de um cartão: menos espaço nas laterais, numa linha só. */
  compact?: boolean
}

export function GoogleReviewsButton({ href, label = reviewsButtonLabel(), rating, compact }: GoogleReviewsButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-12 items-center justify-center rounded-full bg-surface text-sm font-semibold shadow-card transition-colors hover:bg-brand-50 ${
        compact ? 'gap-2 px-4 whitespace-nowrap' : 'flex-wrap gap-x-2.5 gap-y-1 px-6 py-2'
      }`}
    >
      <GoogleIcon className="size-5 shrink-0" />
      {label}
      {rating && (
        <span className="flex items-center gap-1 border-l border-line pl-2.5 tabular-nums">
          {rating}
          <Star className="size-3.5 fill-current text-amber-500" aria-hidden />
          <span className="sr-only">de 5</span>
        </span>
      )}
    </a>
  )
}

export function Stars({ value = 5, className = 'size-4' }: { value?: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-amber-500" role="img" aria-label={`${value} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} className={`${className} ${star <= value ? 'fill-current' : ''}`} aria-hidden />
      ))}
    </span>
  )
}

function ReviewPhoto({ name, src, noReferrer }: { name: string; src?: string; noReferrer?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <Avatar name={name} />
  return (
    <img
      src={src}
      alt=""
      referrerPolicy={noReferrer ? 'no-referrer' : undefined}
      onError={() => setFailed(true)}
      className="size-10 shrink-0 rounded-full object-cover"
    />
  )
}

interface ReviewCardProps {
  author: string
  text: string
  photo?: string
  rating?: number
  when?: string
  authorUrl?: string
  reviewUrl?: string
  /** As fotos do Google podem não carregar quando recebem o endereço da página de origem. */
  noReferrer?: boolean
}

export function ReviewCard({ author, text, photo, rating = 5, when, authorUrl, reviewUrl, noReferrer }: ReviewCardProps) {
  const textRef = useRef<HTMLQuoteElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [truncated, setTruncated] = useState(false)

  // O botão só aparece quando o texto não cabe; isso muda com a largura do cartão.
  useLayoutEffect(() => {
    const element = textRef.current
    if (!element || expanded) return
    const measure = () => setTruncated(element.scrollHeight > element.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [expanded, text])

  return (
    <Card className="flex h-full w-full flex-col p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars value={rating} />
        {when && <span className="text-xs text-muted">{when}</span>}
      </div>

      {/* A altura mínima de 6 linhas mantém os cartões fechados do mesmo tamanho. */}
      <blockquote
        ref={textRef}
        className={`mt-3 min-h-[calc(6*1.625*0.875rem)] text-sm leading-relaxed whitespace-pre-line ${expanded ? '' : 'line-clamp-6'}`}
      >
        “{text}”
      </blockquote>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className={`mt-1 mb-4 cursor-pointer self-start text-sm font-semibold text-brand-700 hover:underline ${truncated || expanded ? '' : 'invisible'}`}
      >
        {expanded ? 'Ler menos' : 'Ler mais'}
      </button>

      {/* mt-auto mantém o rodapé alinhado entre cartões com textos de tamanhos diferentes. */}
      <footer className="mt-auto flex items-center gap-3 border-t border-line pt-4">
        <ReviewPhoto name={author} src={photo} noReferrer={noReferrer} />
        <div className="min-w-0">
          {authorUrl ? (
            <a href={authorUrl} target="_blank" rel="noreferrer" className="block truncate text-sm font-bold hover:underline">
              {author}
            </a>
          ) : (
            <p className="truncate text-sm font-bold">{author}</p>
          )}
          {reviewUrl ? (
            <a href={reviewUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs text-muted hover:text-ink hover:underline">
              <GoogleIcon className="size-3.5 shrink-0" />
              Avaliação no Google Maps
            </a>
          ) : (
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <GoogleIcon className="size-3.5 shrink-0" />
              Avaliação no Google
            </p>
          )}
        </div>
      </footer>
    </Card>
  )
}

/**
 * 6 cartões: 3 + 3 no computador e 2 + 2 + 2 no tablet. São até 5 avaliações (o máximo que o Google
 * devolve) e, por último, o cartão com a nota, o total e o botão para ver todas.
 */
export const MAX_CARDS = 6
export const MAX_REVIEWS = MAX_CARDS - 1

interface ReviewsSummaryCardProps {
  href: string
  /** Nota já formatada, por exemplo "5,0". */
  rating?: string
  stars?: number
  count?: number
}

export function ReviewsSummaryCard({ href, rating, stars = 5, count }: ReviewsSummaryCardProps) {
  return (
    <Card className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
      <GoogleIcon className="size-8" />
      {rating && <p className="font-display text-5xl font-medium lining-nums tabular-nums">{rating}</p>}
      <Stars value={stars} className="size-5" />
      {count !== undefined && (
        <p className="text-sm text-muted">
          {count} {count === 1 ? 'avaliação' : 'avaliações'} no Google Maps
        </p>
      )}
      <div className="mt-2">
        <GoogleReviewsButton
          href={href}
          label={count ? `Ver as ${count} ${count === 1 ? 'avaliação' : 'avaliações'}` : 'Ver no Google'}
          rating={rating}
          compact
        />
      </div>
    </Card>
  )
}

// Cada cartão ocupa 2 colunas: 2 por linha no tablet (4 colunas) e 3 no computador (6 colunas).
// A última linha incompleta fica centralizada. As classes ficam escritas por inteiro para o Tailwind encontrar.
const centerLastRow: Record<number, string> = {
  1: 'md:col-start-2 lg:col-start-3',
  2: 'lg:first:col-start-2',
  3: 'md:last:col-start-2 lg:last:col-start-auto',
  4: 'lg:last:col-start-3',
  5: 'md:last:col-start-2 lg:last:col-start-auto lg:nth-4:col-start-2',
  6: '',
}

// items-start: abrir um cartão não estica os vizinhos da mesma linha.
export const reviewsGridClass = 'grid items-start gap-4 md:grid-cols-4 lg:grid-cols-6'
export function reviewItemClass(total: number) {
  return `flex md:col-span-2 ${centerLastRow[Math.min(total, MAX_CARDS)] ?? ''}`
}
/** O cartão da nota estica até a altura dos vizinhos da mesma linha. */
export const summaryItemClass = 'self-stretch'
