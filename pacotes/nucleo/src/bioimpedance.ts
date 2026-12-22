// Leitura da bioimpedância: faixas de gordura visceral, divisão do peso e idade metabólica.
import { parseISO } from 'date-fns'
import { ageFrom } from './dates'
import type { Measurement } from './types'

const round = (value: number, decimals = 1) => Math.round(value * 10 ** decimals) / 10 ** decimals

/** Faixas usuais de balanças de bioimpedância. A Carolyne precisa confirmar antes do uso clínico. */
export const VISCERAL_BANDS = [
  { max: 9, label: 'Normal' },
  { max: 14, label: 'Elevado' },
  { max: Infinity, label: 'Muito elevado' },
]

export interface WeightShare {
  id: 'muscular' | 'residual' | 'osseo' | 'adiposo'
  label: string
  percent: number
  kg: number
}

export function bioimpedanceResult(measurement: Measurement, birthDate?: string) {
  const { peso, agua, visceral, idadeCorporal, gordura, musculo, ossea } = measurement.values

  const bandIndex = visceral === undefined ? -1 : VISCERAL_BANDS.findIndex((band) => visceral <= band.max)
  const realAge = birthDate ? ageFrom(birthDate, parseISO(measurement.date)) : undefined

  // Sem gordura, músculo e peso não dá para dividir o peso; a massa óssea é opcional.
  let distribution: WeightShare[] | undefined
  if (peso && gordura !== undefined && musculo !== undefined) {
    const bone = ossea ? (ossea / peso) * 100 : 0
    const residual = Math.max(0, 100 - musculo - gordura - bone)
    const share = (id: WeightShare['id'], label: string, percent: number): WeightShare => ({
      id,
      label,
      percent: round(percent),
      kg: round((percent / 100) * peso),
    })
    distribution = [
      share('muscular', 'Muscular', musculo),
      share('residual', 'Residual', residual),
      share('osseo', 'Ósseo', bone),
      share('adiposo', 'Adiposo', gordura),
    ]
  }

  return {
    waterLiters: peso && agua ? round((peso * agua) / 100) : undefined,
    waterPercent: agua,
    visceral: visceral === undefined ? undefined : { level: visceral, bandIndex, label: VISCERAL_BANDS[bandIndex].label },
    metabolicAge: idadeCorporal === undefined ? undefined : { age: idadeCorporal, realAge, difference: realAge === undefined ? undefined : idadeCorporal - realAge },
    distribution,
    hasBone: Boolean(ossea),
  }
}

export function ageDifferenceLabel(difference: number) {
  if (difference === 0) return 'Igual à idade real'
  const years = Math.abs(difference)
  // Texto neutro: a paciente também vê este resultado.
  return `${years} ${years === 1 ? 'ano' : 'anos'} ${difference > 0 ? 'acima' : 'abaixo'} da idade real`
}
