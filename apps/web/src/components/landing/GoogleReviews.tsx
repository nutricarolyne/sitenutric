import type { GoogleReviewsData } from '@nutri/nucleo/googleReviews'
import { formatNumber } from '@nutri/nucleo/text'
import { buscarAvaliacoes } from '../../lib/servicos'
import { useEffect, useState } from 'react'
import { GoogleReviewsButton, MAX_REVIEWS, ReviewCard, reviewItemClass, reviewsButtonLabel, reviewsGridClass, Stars } from './ReviewCard'

/** Avaliações ao vivo do Google. Devolve null enquanto não há chave ou se a consulta falhar. */
export function useGoogleReviews() {
  const [data, setData] = useState<GoogleReviewsData | null>(null)

  useEffect(() => {
    let active = true
    buscarAvaliacoes()
      .then(({ data: result }) => {
        if (active && result && result.reviews.length > 0) setData(result)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  return data
}

export function GoogleReviews({ data, fallbackUrl }: { data: GoogleReviewsData; fallbackUrl: string }) {
  const reviews = data.reviews.slice(0, MAX_REVIEWS)
  return (
    <>
      {data.rating !== undefined && (
        <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-2xl font-bold tracking-tight tabular-nums">{formatNumber(data.rating)}</span>
          <Stars value={Math.round(data.rating)} />
          {data.count !== undefined && (
            <span className="text-sm text-muted">
              {data.count} {data.count === 1 ? 'avaliação' : 'avaliações'} no Google Maps
            </span>
          )}
        </p>
      )}

      <ul className={reviewsGridClass}>
        {reviews.map((review) => (
          <li key={`${review.author}-${review.relativeTime}`} className={reviewItemClass(reviews.length)}>
            <ReviewCard
              author={review.author}
              text={review.text}
              photo={review.photoUrl}
              rating={review.rating}
              when={review.relativeTime}
              authorUrl={review.authorUrl}
              reviewUrl={review.url}
              noReferrer
            />
          </li>
        ))}
      </ul>

      <div className="mt-6 text-center">
        <GoogleReviewsButton
          href={data.mapsUrl ?? fallbackUrl}
          label={reviewsButtonLabel(data.count)}
          rating={data.rating !== undefined ? formatNumber(data.rating) : undefined}
        />
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        Avaliações do Google Maps, na ordem de relevância definida pelo Google. O Google não verifica as avaliações, mas remove conteúdo falso quando o identifica.
      </p>
    </>
  )
}
