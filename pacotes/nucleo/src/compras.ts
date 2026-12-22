// Lista de compras: tira de uma linha da dieta (texto livre) os ingredientes que dá para comprar.

const medida =
  /^(\d+([.,]\d+)?(\s*(a|-)\s*\d+([.,]\d+)?)?\s*(g|kg|ml|l)?\s+)?(colher(es)?( de (sopa|chá|sobremesa))?( (cheia|rasa)s?)?|canecas?|xícaras?( de chá)?|copos?|quadradinhos?|pitadas?|fatias?|unidades?|gotas?|porç(ão|ões)|punhados?|conchas?|pedaços?|potes?)?\s*(\([^)]*\)\s*)?(de\s+)?/i

// Parênteses são explicação ("pode ser cottage", "15 g"); um parêntese sem fechar vai até o fim.
const parenteses = /\s*\([^)]*(\)|$)/g

// Começos de frase que são orientação, não coisa para comprar.
const orientacao = /^(obs\b|nos?\s|nas?\s|pode\b|não\b|nao\b|porém\b|sem\s|evitar\b|tomar?\b|misturad|misturar|de preferência|se\s|quando\b)/i

// Palavra solta como "desnatado" ou "ralada" depois de um "ou" é jeito de preparar, não outro item.
const soDetalhe = /^[a-zà-ú]+(ad|id)[oa]s?$/

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** Um pedaço da linha, sem quantidade, medida e observação ("100g de frango, cozido" → "Frango"). */
function limpar(pedaco: string) {
  let texto = pedaco.trim().split(/,\s+|\s+-\s+|:\s*/)[0]
  if (orientacao.test(texto) || soDetalhe.test(texto)) return ''
  // Repete para casos como "1 colher de sopa de 15 g de aveia".
  for (let i = 0; i < 2; i++) texto = texto.replace(medida, '').trim()
  texto = texto.replace(/[.;:]+$/, '').trim()
  return capitalizar(texto)
}

/**
 * Ingredientes de uma linha da dieta. Separa por "+", "OU" e "ou", e por vírgula quando a linha é
 * só uma lista (temperos). Ignora o modo de preparo depois do primeiro ponto final.
 */
export function itensDeCompra(linha: string): string[] {
  const frase = linha.replace(parenteses, '').split(/\.\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕ])/)[0].trim()
  if (!frase) return []
  const temJuncao = /\s\+\s|\s(OU|ou)\s/.test(frase)
  const pedacos = temJuncao ? frase.split(/\s\+\s|\s(?:OU|ou)\s/) : frase.split(/,\s+/)
  const vistos = new Set<string>()
  const itens: string[] = []
  for (const pedaco of pedacos) {
    const item = limpar(pedaco)
    const chave = item.toLowerCase()
    if (item.length < 2 || item.length > 60 || vistos.has(chave)) continue
    vistos.add(chave)
    itens.push(item)
  }
  return itens
}
