import type { GoogleReviewsData } from '@nutri/nucleo/googleReviews'
import { formatNumber } from '@nutri/nucleo/text'
import { buscarAvaliacoes } from '../../lib/servicos'
import { useEffect, useState } from 'react'
import { MAX_REVIEWS, ReviewCard, reviewItemClass, reviewsGridClass, ReviewsSummaryCard, summaryItemClass } from './ReviewCard'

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
  const total = reviews.length + 1
  return (
    <>
      <ul className={reviewsGridClass}>
        {reviews.map((review) => (
          <li key={`${review.author}-${review.relativeTime}`} className={reviewItemClass(total)}>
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
        <li className={`${reviewItemClass(total)} ${summaryItemClass}`}>
          <ReviewsSummaryCard
            href={data.mapsUrl ?? fallbackUrl}
            rating={data.rating !== undefined ? formatNumber(data.rating) : undefined}
            stars={data.rating !== undefined ? Math.round(data.rating) : undefined}
            count={data.count}
          />
        </li>
      </ul>

      <p className="mt-6 text-center text-xs text-muted">
        Avaliações do Google Maps, na ordem de relevância definida pelo Google. O Google não verifica as avaliações, mas remove conteúdo falso quando o identifica.
      </p>
    </>
  )
}
