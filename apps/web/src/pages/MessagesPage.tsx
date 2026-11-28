import { format, isToday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, MessagesSquare } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Chat } from '../components/chat/Chat'
import { Avatar } from '../components/ui/Avatar'
import { PageHeader } from '../components/ui/PageHeader'
import { useAppData } from '../data/store'

const cleanName = (name: string) => name.replace(/\s*\(demo\)\s*/i, '')

/** Todas as conversas com as pacientes: as com mensagem nova primeiro. */
export function MessagesPage() {
  const { patients, messages } = useAppData()
  const [searchParams, setSearchParams] = useSearchParams()
  const aberta = searchParams.get('paciente')

  const conversas = patients
    .map((patient) => {
      const lista = messages.filter((m) => m.patientId === patient.id)
      const ultima = lista.reduce<(typeof lista)[number] | undefined>((a, b) => (!a || b.createdAt > a.createdAt ? b : a), undefined)
      return { patient, ultima, naoLidas: lista.filter((m) => m.author === 'paciente' && !m.readAt).length }
    })
    .filter((c) => c.ultima)
    .sort((a, b) => b.naoLidas - a.naoLidas || b.ultima!.createdAt.localeCompare(a.ultima!.createdAt))

  const atual = patients.find((p) => p.id === aberta)

  return (
    <div>
      <PageHeader title="Mensagens" subtitle="Conversas com as pacientes pelo app. Elas recebem um aviso no celular quando você responde." />
      <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section className={`${atual ? 'hidden lg:block' : ''} rounded-3xl bg-surface shadow-card ring-1 ring-line ring-inset`}>
          {conversas.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">
              <MessagesSquare className="mx-auto mb-2 size-8 text-brand-300" aria-hidden />
              Nenhuma conversa ainda. Quando uma paciente escrever pelo app, ela aparece aqui. Você também pode começar pela ficha da paciente, na aba Mensagens.
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {conversas.map(({ patient, ultima, naoLidas }) => {
                const quando = parseISO(ultima!.createdAt)
                return (
                  <li key={patient.id}>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ paciente: patient.id })}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-brand-50 ${patient.id === aberta ? 'bg-brand-50' : ''}`}
                    >
                      <Avatar name={cleanName(patient.name)} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-semibold">{cleanName(patient.name)}</span>
                          <span className="shrink-0 text-[11px] text-muted">{isToday(quando) ? format(quando, 'HH:mm') : format(quando, 'd MMM', { locale: ptBR })}</span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className={`truncate text-xs ${naoLidas ? 'font-semibold text-ink' : 'text-muted'}`}>
                            {ultima!.author === 'nutricionista' ? 'Você: ' : ''}
                            {ultima!.text}
                          </span>
                          {naoLidas > 0 && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-700 text-[10px] font-bold text-white">{naoLidas}</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {atual ? (
          <section className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <button type="button" onClick={() => setSearchParams({})} className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-brand-50 lg:hidden" aria-label="Voltar às conversas">
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <p className="font-bold">{cleanName(atual.name)}</p>
            </div>
            <Chat patientId={atual.id} as="nutricionista" otherName={cleanName(atual.name).split(' ')[0]} heightClass="h-[calc(100dvh-20rem)] min-h-72" />
          </section>
        ) : (
          <div className="hidden items-center justify-center rounded-3xl border border-dashed border-line p-10 text-sm text-muted lg:flex">Escolha uma conversa.</div>
        )}
      </div>
    </div>
  )
}
