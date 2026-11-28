// Link de conversa no WhatsApp (wa.me), sem API.

/** Abre a conversa com a mensagem pronta, sem API. Assume número do Brasil quando falta o código do país. */
export function whatsappLink(phone: string | undefined, message: string) {
  const digits = phone?.replace(/\D/g, '')
  if (!digits || digits.length < 10) return undefined
  const number = digits.startsWith('55') && digits.length > 11 ? digits : `55${digits}`
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
