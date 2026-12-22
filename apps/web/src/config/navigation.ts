import { BookOpenText, CalendarDays, House, Images, LibraryBig, MessagesSquare, Salad, Users, Wallet, type LucideIcon } from 'lucide-react'

export type NavSection = 'Atendimento' | 'Planos alimentares' | 'Gestão'

export interface NavItem {
  to: string
  label: string
  /** Versão curta usada na barra inferior do celular. */
  shortLabel?: string
  icon: LucideIcon
  /** Grupo do menu lateral do computador. */
  section: NavSection
  /** Fica na barra de baixo do celular; os outros vão para o "Mais". */
  mobile?: boolean
  /** A rota mostra a página "em breve" até a tela ser construída. */
  comingSoon?: boolean
}

// Novas seções do menu entram aqui.
export const navItems: NavItem[] = [
  { to: '/painel', label: 'Início', mobile: true, icon: House, section: 'Atendimento' },
  { to: '/pacientes', label: 'Pacientes', mobile: true, icon: Users, section: 'Atendimento' },
  { to: '/diario', label: 'Diário das pacientes', shortLabel: 'Diário', icon: Images, section: 'Atendimento' },
  { to: '/mensagens', label: 'Mensagens', shortLabel: 'Chat', mobile: true, icon: MessagesSquare, section: 'Atendimento' },
  { to: '/calendario', label: 'Calendário', shortLabel: 'Agenda', mobile: true, icon: CalendarDays, section: 'Atendimento' },
  { to: '/dietas', label: 'Dietas', icon: Salad, section: 'Planos alimentares' },
  { to: '/planos', label: 'Modelos de dieta', shortLabel: 'Modelos', icon: LibraryBig, section: 'Planos alimentares' },
  { to: '/materiais', label: 'Materiais', icon: BookOpenText, section: 'Planos alimentares' },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet, section: 'Gestão' },
]
