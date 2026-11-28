import { formatCpf } from '@nutri/nucleo/cpf'
import { formatShortDate } from '@nutri/nucleo/dates'
import type { Account, AccountRole, AccountStatus, Patient } from '@nutri/nucleo/types'
import { Ban, Check, KeyRound, RotateCcw, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { conectado, enviarLinkDeSenha } from '../../data/nuvem'
import { useAppData } from '../../data/store'
import { Badge, type BadgeTone } from '../ui/Badge'
import { useConfirm } from '../ui/ConfirmDialog'
import { RowMenu, type RowMenuItem } from '../ui/RowMenu'

export const roleLabels: Record<AccountRole, string> = { admin: 'Admin', nutricionista: 'Nutricionista', paciente: 'Paciente' }

const statusBadges: Record<AccountStatus, { tone: BadgeTone; label: string }> = {
  pendente: { tone: 'warn', label: 'Aguardando' },
  ativo: { tone: 'good', label: 'Ativa' },
  recusado: { tone: 'danger', label: 'Recusada' },
  bloqueado: { tone: 'danger', label: 'Bloqueada' },
}

export const statusOf = (account: Account): AccountStatus => account.status ?? 'ativo'

export function displayName(account: Account, patients: Patient[]) {
  return account.name ?? patients.find((patient) => patient.id === account.patientId)?.name ?? account.email
}

/** Ações de uma conta, num menu. O que não vale para a situação atual aparece desabilitado com o motivo. */
function AccountActions({ account, self, patients }: { account: Account; self: boolean; patients: Patient[] }) {
  const { setAccountStatus, deleteAccount } = useAppData()
  const confirm = useConfirm()
  const name = displayName(account, patients)
  const status = statusOf(account)
  const selfReason = self ? 'Você não pode mudar a própria conta.' : undefined
  const ask = (title: string, message: string, confirmLabel: string, action: () => void) =>
    void confirm({ title, message, confirmLabel, danger: true }).then((ok) => ok && action())

  const items: RowMenuItem[] = [
    ...(conectado
      ? [
          {
            label: 'Enviar link de nova senha',
            icon: KeyRound,
            disabledReason: self ? 'Para a sua conta, use “Esqueceu a senha?” no login.' : undefined,
            onSelect: () =>
              void enviarLinkDeSenha(account.email).then((problem) => (problem ? toast.error(problem) : toast.success(`Link de nova senha enviado para ${account.email}`))),
          },
        ]
      : []),
    {
      label: 'Aprovar',
      icon: Check,
      disabledReason: selfReason ?? (status === 'pendente' || status === 'recusado' ? undefined : 'Só cadastros aguardando ou recusados podem ser aprovados.'),
      onSelect: () => setAccountStatus(account.id, 'ativo'),
    },
    {
      label: 'Recusar',
      icon: X,
      disabledReason: selfReason ?? (status === 'pendente' ? undefined : 'Só cadastros aguardando aprovação podem ser recusados.'),
      onSelect: () => ask(`Recusar o cadastro de ${name}?`, 'A pessoa não vai conseguir entrar. Dá para aprovar depois.', 'Recusar', () => setAccountStatus(account.id, 'recusado')),
    },
    status === 'bloqueado'
      ? { label: 'Desbloquear', icon: RotateCcw, disabledReason: selfReason, onSelect: () => setAccountStatus(account.id, 'ativo') }
      : {
          label: 'Bloquear',
          icon: Ban,
          disabledReason: selfReason ?? (status === 'ativo' ? undefined : 'Só contas ativas podem ser bloqueadas.'),
          onSelect: () => ask(`Bloquear a conta de ${name}?`, 'A pessoa sai na hora e não consegue entrar até ser desbloqueada.', 'Bloquear', () => setAccountStatus(account.id, 'bloqueado')),
        },
    {
      label: 'Excluir conta',
      icon: Trash2,
      danger: true,
      disabledReason: selfReason,
      onSelect: () =>
        ask(
          `Excluir a conta de ${name}?`,
          account.patientId ? 'Só o acesso é apagado. A ficha da paciente continua no painel da nutricionista.' : 'A conta é apagada e não dá para desfazer.',
          'Excluir',
          () => deleteAccount(account.id),
        ),
    },
  ]

  return <RowMenu label={`Ações de ${name}`} items={items} />
}

export function AccountRow({ account, self, patients, showRole = false }: { account: Account; self: boolean; patients: Patient[]; showRole?: boolean }) {
  const badge = statusBadges[statusOf(account)]
  const details = [account.crn, account.cpf && `CPF ${formatCpf(account.cpf)}`, account.phone, account.createdAt && `Desde ${formatShortDate(account.createdAt)}`].filter(Boolean)

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 md:px-6">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {displayName(account, patients)}
          {showRole && <Badge tone="neutral">{roleLabels[account.role]}</Badge>}
          {self && <Badge tone="neutral">Você</Badge>}
          <Badge tone={badge.tone}>{badge.label}</Badge>
        </p>
        <p className="mt-0.5 truncate text-sm text-muted">{account.email}</p>
        {details.length > 0 && <p className="mt-0.5 text-xs text-muted">{details.join(' · ')}</p>}
      </div>
      <AccountActions account={account} self={self} patients={patients} />
    </li>
  )
}

export function AccountList({ accounts, selfId, patients, showRole = false }: { accounts: Account[]; selfId: string; patients: Patient[]; showRole?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {accounts.map((account) => (
        <AccountRow key={account.id} account={account} self={account.id === selfId} patients={patients} showRole={showRole} />
      ))}
    </ul>
  )
}
