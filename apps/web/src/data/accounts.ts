import type { Account } from '@nutri/nucleo/types'

/** Conta da Carolyne: dona dos dados de exemplo e de tudo o que existia antes das várias nutricionistas. */
export const DEFAULT_NUTRITIONIST_ID = 'conta-nutri'

// Contas fictícias do modo de teste. Os mesmos dados estão em notas/acessos-de-teste.md.
export const seedAccounts = (): Account[] => [
  { id: 'conta-admin', email: 'admin@teste.local', password: 'Admin#Teste2026', role: 'admin', name: 'Administração' },
  { id: DEFAULT_NUTRITIONIST_ID, name: 'Carolyne Pereira', shortName: 'Carolyne', crn: 'CRN9 30224', phone: '(31) 97131-0562', email: 'carolyne@teste.local', password: 'Nutri#Teste2026', role: 'nutricionista' },
  { id: 'conta-p1', email: 'ana.beatriz@teste.local', password: 'Paciente#Teste2026', role: 'paciente', patientId: 'p1' },
]

/** Senha inicial entregue à paciente, sem caracteres fáceis de confundir. */
export function generatePassword(length = 10) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const values = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join('')
}
