import { formatDate } from '@nutri/nucleo/dates'
import { mealOptions } from '@nutri/nucleo/mealAnalysis'
import { formatNumber } from '@nutri/nucleo/text'
import type { MealAnalysis, MealLog, Patient } from '@nutri/nucleo/types'
import { Camera, ImagePlus, Loader2, Save, Sparkles, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ClipboardEvent } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { Button } from '../ui/Button'
import { Card, SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { Field, inputClass, textareaClass } from '../ui/Field'
import { RowMenu } from '../ui/RowMenu'
import { useProfile } from '../../data/profile'
import { FeedbackBox, FeedbackView } from './FeedbackBox'
import { MealAnalysisView } from './MealAnalysisView'
import { MealVisual } from './MealVisual'
import { aiErrorMessages, mealForTime, preparePhoto, SHARED_PHOTO, useAiStatus } from './diaryTools'

type Photo = Awaited<ReturnType<typeof preparePhoto>>

/** Diário da paciente: registra a refeição com foto e, se quiser, calcula os nutrientes com IA. */
export function MealDiary({ patient }: { patient: Patient }) {
  const { mealLogs, settings } = useAppData()
  const logs = mealLogs.filter((log) => log.patientId === patient.id)
  return (
    <div className="grid gap-4">
      <NewMealCard patient={patient} aiEnabled={settings.mealAnalysis} />
      <SectionCard title="Meus registros">
        {logs.length > 0 ? (
          <ul className="divide-y divide-line">
            {logs.map((log) => (
              <MealLogRow key={log.id} log={log} canDelete />
            ))}
          </ul>
        ) : (
          <EmptyState title="Seu diário ainda está vazio">Registre a primeira refeição acima.</EmptyState>
        )}
      </SectionCard>
    </div>
  )
}

function NewMealCard({ patient, aiEnabled }: { patient: Patient; aiEnabled: boolean }) {
  const { addMealLog } = useAppData()
  const aiStatus = useAiStatus()
  const [searchParams, setSearchParams] = useSearchParams()
  const [meal, setMeal] = useState(mealForTime)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  async function applyPhoto(source: Blob) {
    try {
      setPhoto(await preparePhoto(source))
      setAnalysis(null)
    } catch (error) {
      toast.error((error as Error).message || 'Não deu para abrir essa foto.')
    }
  }

  // Foto compartilhada da galeria (ou de outro app) para o app instalado: o service worker deixa no cache.
  useEffect(() => {
    if (searchParams.get('compartilhado') !== '1' || !('caches' in window)) return
    void (async () => {
      const cache = await caches.open(SHARED_PHOTO.cache)
      const response = await cache.match(SHARED_PHOTO.path)
      if (response) {
        await applyPhoto(await response.blob())
        await cache.delete(SHARED_PHOTO.path)
      }
      setSearchParams({ aba: 'diario' }, { replace: true })
    })()
  }, [searchParams, setSearchParams])

  function handlePaste(event: ClipboardEvent) {
    const file = [...event.clipboardData.files].find((item) => item.type.startsWith('image/'))
    if (file) {
      event.preventDefault()
      void applyPhoto(file)
    }
  }

  const aiReason = !aiEnabled
    ? 'A análise com IA está desligada pela administração.'
    : aiStatus === 'indisponivel'
      ? 'A análise com IA ainda não foi ativada.'
      : !photo
        ? 'Escolha uma foto primeiro.'
        : undefined

  async function analyze() {
    if (!photo || aiReason) return
    setAnalyzing(true)
    try {
      const response = await fetch('/api/analisar-prato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: photo.forAnalysis, meal }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.analysis) throw new Error(aiErrorMessages[body.error] ?? 'Não deu para analisar agora. Tente de novo.')
      setAnalysis(body.analysis as MealAnalysis)
    } catch (error) {
      toast.error(error instanceof TypeError ? 'Sem conexão com o servidor. Confira a internet e tente de novo.' : (error as Error).message)
    } finally {
      setAnalyzing(false)
    }
  }

  function save() {
    addMealLog({ patientId: patient.id, meal, note: note.trim() || undefined, photo: photo?.thumbnail, analysis: analysis ?? undefined })
    setPhoto(null)
    setAnalysis(null)
    setNote('')
    setMeal(mealForTime())
  }

  const pick = async (input: HTMLInputElement | null) => {
    const file = input?.files?.[0]
    if (file) await applyPhoto(file)
    if (input) input.value = ''
  }

  return (
    <Card className="p-5 md:p-6">
      <div onPaste={handlePaste}>
        <h2 className="text-base font-bold tracking-tight">Registrar refeição</h2>
        <p className="mt-1 text-sm text-muted">Tire uma foto do prato ou escolha uma da galeria. Também dá para colar uma imagem copiada.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Refeição">
            <select value={meal} onChange={(event) => setMeal(event.target.value)} className={inputClass}>
              {mealOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Foto</span>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => cameraRef.current?.click()}>
                <Camera className="size-4" aria-hidden />
                Tirar foto
              </Button>
              <Button variant="secondary" onClick={() => galleryRef.current?.click()}>
                <ImagePlus className="size-4" aria-hidden />
                Galeria
              </Button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(event) => void pick(event.currentTarget)} />
            <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(event) => void pick(event.currentTarget)} />
          </div>
        </div>

        {photo && (
          <div className="relative mt-4 w-fit">
            <img src={photo.forAnalysis} alt="Foto escolhida da refeição" className="max-h-72 rounded-2xl object-cover" />
            <button
              type="button"
              onClick={() => {
                setPhoto(null)
                setAnalysis(null)
              }}
              aria-label="Tirar a foto"
              title="Tirar a foto"
              className="absolute top-2 right-2 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-card"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}

        <Field label="Como foi esse momento? (opcional)" className="mt-4">
          <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={2} className={textareaClass} />
        </Field>

        <p className="mt-3 text-xs text-muted">
          Do Instagram: salve a foto no celular e escolha pela galeria. No Android, com o app instalado, dá para compartilhar a foto da galeria direto para cá.
        </p>

        {analysis && (
          <div className="mt-4 rounded-2xl p-4 ring-1 ring-line ring-inset">
            <MealAnalysisView analysis={analysis} />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => void analyze()} disabled={analyzing} aria-disabled={Boolean(aiReason)} title={aiReason} className={aiReason ? 'cursor-not-allowed opacity-50' : ''}>
            {analyzing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
            {analyzing ? 'Calculando…' : analysis ? 'Calcular de novo' : 'Calcular nutrientes com IA'}
          </Button>
          <Button onClick={save} disabled={!photo && !note.trim()} title={!photo && !note.trim() ? 'Escolha uma foto ou escreva como foi.' : undefined}>
            <Save className="size-4" aria-hidden />
            Salvar no diário
          </Button>
        </div>
        {aiReason && photo && <p className="mt-2 text-xs text-muted">{aiReason}</p>}
        <p className="mt-2 text-xs text-muted">Ao calcular, a foto é enviada para a OpenAI, empresa que faz a análise. Não fotografe pessoas nem documentos.</p>
      </div>
    </Card>
  )
}

/** Uma refeição do diário. A nutricionista vê a mesma linha, sem excluir. */
export function MealLogRow({ log, canDelete = false, canReply = false }: { log: MealLog; canDelete?: boolean; canReply?: boolean }) {
  const { deleteMealLog } = useAppData()
  const profile = useProfile(log.ownerId)
  const confirm = useConfirm()
  const totals = log.analysis?.totals
  return (
    <li className="px-5 py-3.5 md:px-6">
      <div className="flex items-start gap-3">
        <MealVisual log={log} showNote={false} alt={`Foto do ${log.meal.toLowerCase()}`} className="size-16 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{log.meal}</p>
          <p className="text-xs text-muted first-letter:uppercase">{formatDate(log.createdAt, "EEEE, d 'de' MMM 'às' HH:mm")}</p>
          {log.note && <p className="mt-1 text-sm">{log.note}</p>}
          {totals && (
            <p className="mt-1 text-sm text-muted tabular-nums">
              {formatNumber(totals.kcal, 0)} kcal · P {formatNumber(totals.proteinG)} g · C {formatNumber(totals.carbsG)} g · G {formatNumber(totals.fatG)} g
            </p>
          )}
        </div>
        {canDelete && (
          <RowMenu
            label={`Ações do registro de ${log.meal.toLowerCase()}`}
            items={[
              {
                label: 'Excluir registro',
                icon: Trash2,
                danger: true,
                onSelect: () =>
                  void confirm({ title: 'Excluir este registro do diário?', message: 'A foto e a análise saem do diário e a sua nutricionista deixa de ver.', confirmLabel: 'Excluir', danger: true }).then(
                    (ok) => ok && deleteMealLog(log.id),
                  ),
              },
            ]}
          />
        )}
      </div>
      {canReply ? (
        <div className="mt-3 ml-19">
          <FeedbackBox log={log} />
        </div>
      ) : (
        log.feedback && (
          <div className="ml-19">
            <FeedbackView feedback={log.feedback} name={profile.shortName} />
          </div>
        )
      )}
      {log.analysis && (
        <details className="mt-2 ml-19">
          <summary className="cursor-pointer text-sm font-semibold text-brand-700">Ver análise da IA</summary>
          <div className="mt-2">
            <MealAnalysisView analysis={log.analysis} />
          </div>
        </details>
      )}
    </li>
  )
}
