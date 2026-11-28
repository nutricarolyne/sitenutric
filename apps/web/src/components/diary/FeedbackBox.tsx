import type { MealLog } from '@nutri/nucleo/types'
import { MessageCircleHeart, Send } from 'lucide-react'
import { useState } from 'react'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { textareaClass } from '../ui/Field'

/** A nutricionista escreve um retorno sobre o registro; a paciente vê no diário dela. */
export function FeedbackBox({ log }: { log: MealLog }) {
  const { setMealFeedback } = useAppData()
  const [text, setText] = useState(log.feedback ?? '')
  const changed = text.trim() !== (log.feedback ?? '')
  return (
    <div className="grid gap-2">
      <label htmlFor={`retorno-${log.id}`} className="flex items-center gap-1.5 text-sm font-semibold">
        <MessageCircleHeart className="size-4 text-brand-700" aria-hidden />
        Seu retorno para a paciente
      </label>
      <textarea id={`retorno-${log.id}`} value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="Ex.: Ótima escolha de legumes! Que tal incluir uma proteína no lanche?" className={textareaClass} />
      <div>
        <Button size="sm" variant={changed ? 'primary' : 'secondary'} disabled={!changed} onClick={() => setMealFeedback(log.id, text)}>
          <Send className="size-3.5" aria-hidden />
          {log.feedback ? 'Atualizar retorno' : 'Enviar retorno'}
        </Button>
      </div>
    </div>
  )
}

/** Como a paciente vê o retorno da nutricionista. */
export function FeedbackView({ feedback, name }: { feedback: string; name: string }) {
  return (
    <div className="mt-2 rounded-2xl bg-brand-50 px-3.5 py-2.5 text-sm">
      <p className="flex items-center gap-1.5 text-xs font-bold text-brand-900">
        <MessageCircleHeart className="size-3.5" aria-hidden />
        Retorno da {name}
      </p>
      <p className="mt-1 whitespace-pre-line">{feedback}</p>
    </div>
  )
}
