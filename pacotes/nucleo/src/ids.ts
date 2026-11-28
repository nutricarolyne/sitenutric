// Identificadores internos. Nunca aparecem na tela.
// São UUIDs, o formato que o banco usa. O prefixo fica só como pista de leitura no código.

// O núcleo roda no navegador e no Node; os dois têm crypto global.
interface Crypto {
  randomUUID?: () => string
  getRandomValues: (array: Uint8Array) => Uint8Array
}
declare const crypto: Crypto

function uuid() {
  // randomUUID só existe em endereço seguro (https ou localhost); getRandomValues existe sempre.
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b: number) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export const newId = (_prefix: string) => uuid()

export const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
