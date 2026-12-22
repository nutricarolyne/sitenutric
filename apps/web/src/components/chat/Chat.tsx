import type { ChatMessage } from '@nutri/nucleo/types'
import { format, isSameDay, isToday, isYesterday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Check, CheckCheck, SendHorizontal } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useAppData } from '../../data/store'

const rotuloDoDia = (data: Date) => (isToday(data) ? 'Hoje' : isYesterday(data) ? 'Ontem' : format(data, "d 'de' MMMM", { locale: ptBR }))

interface ChatProps {
  patientId: string
  /** Quem está escrevendo nesta tela. */
  as: ChatMessage['author']
  /** Nome de quem está do outro lado, para a mensagem de boas-vindas. */
  otherName: string
  /** Altura da área das mensagens (a conversa rola dentro dela). */
  heightClass?: string
  /** Aparece acima da conversa quando ainda não há mensagens. */
  empty?: ReactNode
  /** Começos de mensagem para tocar, mostrados enquanto a conversa está vazia. */
  sugestoes?: string[]
}

/** Conversa entre paciente e nutricionista. As mensagens chegam na hora; as da outra pessoa ficam lidas ao abrir. */
export function Chat({ patientId, as, otherName, heightClass = 'h-[60dvh]', empty, sugestoes }: ChatProps) {
  const { messages, sendMessage, markMessagesRead } = useAppData()
  const conversa = messages.filter((m) => m.patientId === patientId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const [texto, setTexto] = useState('')
  const lista = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)
  const naoLidas = conversa.filter((m) => m.author !== as && !m.readAt).length

  useEffect(() => {
    if (naoLidas > 0) markMessagesRead(patientId, as)
  }, [naoLidas, patientId, as, markMessagesRead])

  useLayoutEffect(() => {
    // Rola só a conversa (não a página) até a última mensagem.
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [conversa.length])

  function enviar() {
    if (!texto.trim()) return
    sendMessage(patientId, as, texto)
    setTexto('')
  }

  function aoTeclar(event: KeyboardEvent<HTMLTextAreaElement>) {
    // No computador, Enter envia e Shift+Enter quebra a linha. No celular, o botão envia.
    if (event.key === 'Enter' && !event.shiftKey && window.matchMedia('(pointer: fine)').matches) {
      event.preventDefault()
      enviar()
    }
  }

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line ring-inset">
      <div ref={lista} className={`${conversa.length === 0 ? 'min-h-40' : heightClass} overflow-y-auto overscroll-contain bg-[radial-gradient(circle_at_top,var(--color-brand-50),transparent_70%)] px-3 py-4`} aria-live="polite">
        {conversa.length === 0 && (
          <div className="mx-auto mt-6 max-w-xs text-center text-sm text-muted">
            {empty ?? <p>Nenhuma mensagem ainda. Escreva para {otherName}.</p>}
            {sugestoes && sugestoes.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {sugestoes.map((sugestao) => (
                  <button
                    key={sugestao}
                    type="button"
                    onClick={() => (setTexto(sugestao), campo.current?.focus())}
                    className="cursor-pointer rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-brand-900 ring-1 ring-brand-100 ring-inset hover:bg-brand-50"
                  >
                    {sugestao}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {conversa.map((m, i) => {
          const data = parseISO(m.createdAt)
          const anterior = conversa[i - 1]
          const novoDia = !anterior || !isSameDay(parseISO(anterior.createdAt), data)
          const minha = m.author === as
          return (
            <div key={m.id}>
              {novoDia && (
                <p className="my-3 text-center">
                  <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-line ring-inset">{rotuloDoDia(data)}</span>
                </p>
              )}
              <div className={`mb-1.5 flex ${minha ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${minha ? 'rounded-br-md bg-fill text-white' : 'rounded-bl-md bg-canvas text-ink ring-1 ring-line ring-inset'}`}>
                  <p className="break-words whitespace-pre-wrap">{m.text}</p>
                  <p className={`mt-0.5 flex items-center justify-end gap-1 text-[10px] ${minha ? 'text-white/75' : 'text-muted'}`}>
                    {format(data, 'HH:mm')}
                    {minha && (m.readAt ? <CheckCheck className="size-3.5" aria-label="Lida" /> : <Check className="size-3.5" aria-label="Enviada" />)}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          enviar()
        }}
        className="flex items-end gap-2 border-t border-line bg-surface p-2.5"
      >
        <textarea
          ref={campo}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={aoTeclar}
          rows={1}
          maxLength={2000}
          placeholder="Escreva uma mensagem"
          aria-label="Mensagem"
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-line bg-canvas/60 px-3.5 py-2.5 text-sm outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-100 [field-sizing:content]"
        />
        <button type="submit" disabled={!texto.trim()} aria-label="Enviar" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-fill text-white disabled:opacity-40">
          <SendHorizontal className="size-5" aria-hidden />
        </button>
      </form>
    </div>
  )
}
