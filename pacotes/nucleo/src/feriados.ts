// Feriados nacionais do Brasil, para a agenda não oferecer horário nesses dias.

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function pascoa(ano: number) {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(ano, mes - 1, dia)
}

const chave = (data: Date) =>
  `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`

/**
 * Feriados nacionais do ano (yyyy-MM-dd → nome). Só os da lei federal, sem pontos facultativos
 * (Carnaval e Corpus Christi) nem feriados de estado ou cidade, que a nutricionista fecha à mão.
 */
export function feriadosNacionais(ano: number): Record<string, string> {
  const sextaSanta = pascoa(ano)
  sextaSanta.setDate(sextaSanta.getDate() - 2)
  const fixos: [number, number, string][] = [
    [1, 1, 'Confraternização Universal'],
    [4, 21, 'Tiradentes'],
    [5, 1, 'Dia do Trabalho'],
    [9, 7, 'Independência do Brasil'],
    [10, 12, 'Nossa Senhora Aparecida'],
    [11, 2, 'Finados'],
    [11, 15, 'Proclamação da República'],
    [11, 20, 'Dia Nacional de Zumbi e da Consciência Negra'],
    [12, 25, 'Natal'],
  ]
  const lista: Record<string, string> = { [chave(sextaSanta)]: 'Sexta-feira Santa' }
  for (const [mes, dia, nome] of fixos) lista[chave(new Date(ano, mes - 1, dia))] = nome
  return lista
}

/** Nome do feriado nacional nesse dia (yyyy-MM-dd), ou undefined. */
export const feriadoEm = (dia: string) => feriadosNacionais(Number(dia.slice(0, 4)))[dia]
