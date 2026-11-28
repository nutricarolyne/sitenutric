// CPF: máscara enquanto digita e conferência dos dígitos verificadores.

/** Só os números do CPF. */
export const cpfDigits = (value: string) => value.replace(/\D/g, '').slice(0, 11)

/** Máscara 000.000.000-00 enquanto a pessoa digita. */
export function formatCpf(value: string) {
  const digits = cpfDigits(value)
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2')
}

/** Confere os dois dígitos verificadores. Não diz se o CPF existe na Receita. */
export function isValidCpf(value: string) {
  const digits = cpfDigits(value)
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false
  const check = (length: number) => {
    let sum = 0
    for (let i = 0; i < length; i++) sum += Number(digits[i]) * (length + 1 - i)
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return check(9) === Number(digits[9]) && check(10) === Number(digits[10])
}
