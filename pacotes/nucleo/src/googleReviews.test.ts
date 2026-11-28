import { describe, expect, it } from 'vitest'
import { normalizeReviews } from './googleReviews'

describe('avaliações do Google', () => {
  it('mantém o texto original, o autor e a foto', () => {
    const data = normalizeReviews({
      rating: 5,
      userRatingCount: 2,
      googleMapsUri: 'https://maps.example/ficha',
      reviews: [
        {
          rating: 5,
          text: { text: 'Tradução' },
          originalText: { text: 'Texto original' },
          relativePublishTimeDescription: 'há 3 meses',
          googleMapsUri: 'https://maps.example/avaliacao',
          authorAttribution: { displayName: 'Paciente Fictícia', uri: 'https://maps.example/autora', photoUri: 'https://fotos.example/a.jpg' },
        },
      ],
    })

    expect(data).toMatchObject({ rating: 5, count: 2, mapsUrl: 'https://maps.example/ficha' })
    expect(data.reviews[0]).toEqual({
      author: 'Paciente Fictícia',
      authorUrl: 'https://maps.example/autora',
      photoUrl: 'https://fotos.example/a.jpg',
      rating: 5,
      text: 'Texto original',
      relativeTime: 'há 3 meses',
      url: 'https://maps.example/avaliacao',
    })
  })

  it('usa o texto traduzido quando não há original e ignora avaliação sem texto', () => {
    const data = normalizeReviews({ reviews: [{ text: { text: 'Só tradução' } }, { rating: 5 }, { text: { text: '   ' } }] })
    expect(data.reviews.map((review) => review.text)).toEqual(['Só tradução'])
  })

  it('aceita resposta sem avaliações', () => {
    expect(normalizeReviews({}).reviews).toEqual([])
  })
})
