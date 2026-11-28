// Avaliações do Google: converte a resposta da Places API no formato que o site mostra.
export interface GoogleReview {
  author: string
  authorUrl?: string
  photoUrl?: string
  rating: number
  /** Texto original escrito pela paciente. */
  text: string
  relativeTime?: string
  url?: string
}

export interface GoogleReviewsData {
  rating?: number
  count?: number
  mapsUrl?: string
  reviews: GoogleReview[]
}

interface PlacesReview {
  rating?: number
  text?: { text?: string }
  originalText?: { text?: string }
  relativePublishTimeDescription?: string
  googleMapsUri?: string
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string }
}

interface PlacesResponse {
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
  reviews?: PlacesReview[]
}

/** Prefere o texto original à tradução e descarta avaliações sem texto. */
export function normalizeReviews(raw: PlacesResponse): GoogleReviewsData {
  return {
    rating: raw.rating,
    count: raw.userRatingCount,
    mapsUrl: raw.googleMapsUri,
    reviews: (raw.reviews ?? []).flatMap((review) => {
      const text = review.originalText?.text ?? review.text?.text
      if (!text?.trim()) return []
      return [
        {
          author: review.authorAttribution?.displayName ?? 'Paciente',
          authorUrl: review.authorAttribution?.uri,
          photoUrl: review.authorAttribution?.photoUri,
          rating: review.rating ?? 5,
          text,
          relativeTime: review.relativePublishTimeDescription,
          url: review.googleMapsUri,
        },
      ]
    }),
  }
}
