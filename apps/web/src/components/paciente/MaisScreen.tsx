import { textoDaVersao } from '../../lib/atualizacao'
import type { LucideIcon } from 'lucide-react'
import { BookOpenText, CalendarDays, FileText, Flower2, MessageCircle, ShoppingBasket, Sprout, TrendingUp, UserRound, Wallet } from 'lucide-react'
import { latestOf } from '@nutri/nucleo/paciente'
import { useAppData } from '../../data/store'
import type { PatientScreenProps, SubScreen } from './shared'

/** "Meu espaço": atalhos para as outras partes da área da paciente. */
export function MaisScreen({ patient, profile, go }: PatientScreenProps) {
  const { patientLogs } = useAppData()
  const pregnant = latestOf(patientLogs, patient.id, 'gestacao')?.data.pregnant ?? false

  const tiles: { screen: SubScreen; icon: LucideIcon; title: string; text: string }[] = [
    { screen: 'evolucao', icon: TrendingUp, title: 'Minha evolução', text: 'Peso e avaliações.' },
    { screen: 'compras', icon: ShoppingBasket, title: 'Lista de compras', text: 'Organize o que precisa.' },
    { screen: 'consultas', icon: CalendarDays, title: 'Consultas', text: 'Próximos encontros e histórico.' },
    { screen: 'ciclo', icon: Flower2, title: pregnant ? 'Minha gestação' : 'Ciclo e sintomas', text: pregnant ? 'Semanas e registros.' : 'Como você está se sentindo.' },
    { screen: 'intestino', icon: Sprout, title: 'Intestino e hábitos', text: 'Check-in do dia.' },
    { screen: 'exames', icon: FileText, title: 'Exames e documentos', text: 'Envie e consulte arquivos.' },
    { screen: 'materiais', icon: BookOpenText, title: 'Materiais', text: `Orientações da ${profile.shortName}.` },
    { screen: 'pagamentos', icon: Wallet, title: 'Pagamentos', text: 'Valores e recibos.' },
    { screen: 'contato', icon: MessageCircle, title: 'Contato', text: `Falar com a ${profile.shortName}.` },
    { screen: 'perfil', icon: UserRound, title: 'Meu perfil', text: 'Dados, tema e senha.' },
  ]

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.14em] text-brand-700 uppercase">Tudo num lugar</p>
      <h1 className="mb-4 font-display text-3xl font-medium text-brand-900">Meu espaço</h1>
      <ul className="grid grid-cols-2 gap-3">
        {tiles.map(({ screen, icon: Icon, title, text }) => (
          <li key={screen}>
            <button type="button" onClick={() => go(screen)} className="h-full w-full cursor-pointer rounded-3xl bg-surface p-4 text-left shadow-card ring-1 ring-line ring-inset transition-colors hover:bg-brand-50">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon className="size-5" aria-hidden />
              </span>
              <p className="mt-3 font-bold">{title}</p>
              <p className="text-xs text-muted">{text}</p>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-xs text-muted">{textoDaVersao()}</p>
    </div>
  )
}
