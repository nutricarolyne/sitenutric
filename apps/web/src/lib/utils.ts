import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Usado pelos componentes do Skiper UI.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
