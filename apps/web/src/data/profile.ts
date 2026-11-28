import type { Account } from '@nutri/nucleo/types'
import { DEFAULT_NUTRITIONIST_ID } from './accounts'
import { useAppData } from './store'

// Perfil da nutricionista que aparece no painel, nos documentos e na área da paciente.
// Vem da conta dela, e não mais de um arquivo fixo, para servir a qualquer nutricionista.

export interface Profile {
  id: string
  fullName: string
  /** Como as pacientes chamam a nutricionista. */
  shortName: string
  crn?: string
  phone?: string
}

export function profileOf(account: Account | undefined): Profile {
  const fullName = account?.name?.trim() || 'Nutricionista'
  return {
    id: account?.id ?? '',
    fullName,
    shortName: account?.shortName?.trim() || fullName.split(' ')[0],
    crn: account?.crn?.trim() || undefined,
    phone: account?.phone?.trim() || undefined,
  }
}

/** Nome e CRN juntos, como no rodapé dos documentos. */
export const signature = (profile: Profile) => [profile.fullName, profile.crn].filter(Boolean).join(' · ')

/** Perfil da dona do registro; sem dona, o da Carolyne, a nutricionista do site. */
export function useProfile(ownerId?: string) {
  const { accounts } = useAppData()
  return profileOf(accounts.find((account) => account.id === (ownerId ?? DEFAULT_NUTRITIONIST_ID)))
}
