import { mealOptions } from '@nutri/nucleo/mealAnalysis'
import type { MealAnalysis, Patient } from '@nutri/nucleo/types'
import { Camera, ImagePlus, Loader2, PenLine, RefreshCw, Save, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type ClipboardEvent, type ReactNode, type SyntheticEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { useAppData } from '../../data/store'
import { analisarPrato } from '../../lib/servicos'
import { aiErrorMessages, mealForTime, preparePhoto, SHARED_PHOTO, useAiStatus } from './diaryTools'
import { MealAnalysisView } from './MealAnalysisView'
import { mealIcon } from './MealVisual'

type Photo = Awaited<ReturnType<typeof preparePhoto>>

// O registro de uma refeição em três passos: escolher de onde vem a foto (câmera ou galeria),
// ver a foto em tela cheia e escolher a refeição, e salvar. O passo fica no endereço
// (?aba=diario&registrar=1 para a escolha, &nova=1 para a tela da foto), assim o voltar do celular fecha o passo aberto.

interface EscolherFoto {
  camera: () => void
  galeria: () => void
  semFoto: () => void
}

type AoEscolher = (foto: Blob | null) => void

/**
 * Os dois campos de arquivo escondidos (câmera e galeria). Cada janela tem os seus: com um <dialog> aberto,
 * o resto da página fica inerte e o clique num campo de fora poderia não abrir a câmera.
 */
function useEscolherFoto(aoEscolher: AoEscolher) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const galeriaRef = useRef<HTMLInputElement>(null)
  const escolher: EscolherFoto = {
    camera: () => cameraRef.current?.click(),
    galeria: () => galeriaRef.current?.click(),
    semFoto: () => aoEscolher(null),
  }
  const aoMudar = (input: HTMLInputElement) => {
    const arquivo = input.files?.[0]
    if (arquivo) aoEscolher(arquivo)
    input.value = ''
  }
  const campos = (
    <>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => aoMudar(e.currentTarget)} />
      <input ref={galeriaRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => aoMudar(e.currentTarget)} />
    </>
  )
  return { escolher, campos }
}

/** Cartão do topo do diário: os dois botões grandes e o registro sem foto. */
export function CartaoRegistrar({ aoEscolher }: { aoEscolher: AoEscolher }) {
  const { escolher, campos } = useEscolherFoto(aoEscolher)
  return (
    <section className="relative overflow-hidden rounded-3xl bg-linear-135 from-fill to-fill-hover p-5 text-white shadow-card">
      {campos}
      <span aria-hidden className="absolute -top-14 -right-12 size-44 rounded-full bg-white/[0.08]" />
      <div className="relative">
        <p className="text-xs font-bold tracking-[0.14em] text-white/75 uppercase">Registrar refeição</p>
        <p className="mt-1.5 font-display text-2xl leading-tight">O que tem no seu prato agora?</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <BotaoGrande icone={<Camera className="size-6" aria-hidden />} onClick={escolher.camera}>Tirar foto</BotaoGrande>
          <BotaoGrande icone={<ImagePlus className="size-6" aria-hidden />} onClick={escolher.galeria}>Galeria</BotaoGrande>
        </div>
        <button type="button" onClick={escolher.semFoto} className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-semibold text-white/85 underline-offset-4 hover:underline">
          <PenLine className="size-4" aria-hidden />
          Registrar sem foto
        </button>
      </div>
    </section>
  )
}

function BotaoGrande({ icone, onClick, children }: { icone: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-white/[0.14] text-sm font-bold ring-1 ring-white/20 transition-colors ring-inset hover:bg-white/[0.22]">
      {icone}
      {children}
    </button>
  )
}

/** Folha que sobe de baixo ao tocar na aba Diário: câmera, galeria ou só ver o diário. */
export function FolhaEscolher({ aoEscolher, aoFechar }: { aoEscolher: AoEscolher; aoFechar: () => void }) {
  const dialogo = useDialogo(aoFechar)
  const { escolher, campos } = useEscolherFoto(aoEscolher)
  const opcao = 'flex w-full cursor-pointer items-center gap-4 rounded-2xl p-3.5 text-left ring-1 ring-line transition-colors ring-inset hover:bg-brand-50'
  return (
    <dialog ref={dialogo.ref} onCancel={dialogo.onCancel} aria-labelledby="folha-titulo" className="m-0 h-dvh max-h-none w-full max-w-none items-end justify-center bg-transparent p-0 text-ink backdrop:bg-transparent open:flex">
      {campos}
      <button type="button" aria-label="Fechar" tabIndex={-1} onClick={aoFechar} className="absolute inset-0 cursor-default bg-black/45 backdrop-blur-[2px]" />
      <div className="relative w-full max-w-lg rounded-t-[2rem] bg-surface px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-card">
        <span aria-hidden className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-line" />
        <h2 id="folha-titulo" className="font-display text-2xl font-medium text-brand-900">Registrar refeição</h2>
        <p className="mt-0.5 text-sm text-muted">Tire uma foto do prato ou escolha uma da galeria.</p>
        <div className="mt-4 grid gap-2.5">
          <button type="button" data-autofocus onClick={escolher.camera} className={opcao}>
            <IconeRedondo><Camera className="size-5" aria-hidden /></IconeRedondo>
            <span><span className="block font-bold">Tirar foto</span><span className="block text-sm text-muted">Abre a câmera do celular</span></span>
          </button>
          <button type="button" onClick={escolher.galeria} className={opcao}>
            <IconeRedondo><ImagePlus className="size-5" aria-hidden /></IconeRedondo>
            <span><span className="block font-bold">Escolher da galeria</span><span className="block text-sm text-muted">Uma foto que você já tirou</span></span>
          </button>
          <button type="button" onClick={escolher.semFoto} className={opcao}>
            <IconeRedondo><PenLine className="size-5" aria-hidden /></IconeRedondo>
            <span><span className="block font-bold">Escrever sem foto</span><span className="block text-sm text-muted">Conte como foi a refeição</span></span>
          </button>
        </div>
        <button type="button" onClick={aoFechar} className="mt-3 h-12 w-full cursor-pointer rounded-2xl text-sm font-bold text-brand-700 hover:bg-brand-50">
          Ver meu diário
        </button>
      </div>
    </dialog>
  )
}

function IconeRedondo({ children }: { children: ReactNode }) {
  return <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">{children}</span>
}

/**
 * Abre como <dialog> nativo (igual ao Modal do projeto): o foco fica preso dentro e o Esc fecha.
 * A página de trás não rola enquanto está aberto.
 */
function useDialogo(aoFechar: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialogo = ref.current
    if (dialogo && !dialogo.open) dialogo.showModal()
    // O foco começa no botão marcado (o showModal escolheria o primeiro campo, que é invisível).
    dialogo?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      if (dialogo?.open) dialogo.close()
      document.body.style.overflow = antes
    }
  }, [])
  const onCancel = (event: SyntheticEvent) => {
    event.preventDefault()
    aoFechar()
  }
  return { ref, onCancel }
}

/**
 * Tela cheia com a foto escolhida: escolher a refeição, contar como foi, calcular com IA e salvar.
 * Sem foto (photo null), vira só o registro escrito.
 */
export function TelaDaFoto({
  patient,
  aiEnabled,
  photo,
  aoEscolher,
  aoFechar,
}: {
  patient: Patient
  aiEnabled: boolean
  photo: Photo | null
  aoEscolher: AoEscolher
  aoFechar: () => void
}) {
  const { addMealLog } = useAppData()
  const aiStatus = useAiStatus()
  const [meal, setMeal] = useState(mealForTime)
  const [note, setNote] = useState('')
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const dialogo = useDialogo(aoFechar)
  const { escolher, campos } = useEscolherFoto(aoEscolher)

  // Foto nova (trocada) pede análise nova.
  useEffect(() => setAnalysis(null), [photo])

  function handlePaste(event: ClipboardEvent) {
    const file = [...event.clipboardData.files].find((item) => item.type.startsWith('image/'))
    if (file) {
      event.preventDefault()
      aoEscolher(file)
    }
  }

  const aiReason = !photo
    ? undefined
    : !aiEnabled
      ? 'A análise com IA está desligada pela administração.'
      : aiStatus === 'indisponivel'
        ? 'A análise com IA ainda não foi ativada.'
        : undefined

  async function analyze() {
    if (!photo || aiReason) return
    setAnalyzing(true)
    try {
      const result = await analisarPrato(photo.forAnalysis, meal)
      if ('erro' in result) throw new Error(aiErrorMessages[result.erro] ?? 'Não deu para analisar agora. Tente de novo.')
      setAnalysis(result)
    } catch (error) {
      toast.error(error instanceof TypeError ? 'Sem conexão com o servidor. Confira a internet e tente de novo.' : (error as Error).message)
    } finally {
      setAnalyzing(false)
    }
  }

  const podeSalvar = Boolean(photo || note.trim())
  function save() {
    if (!podeSalvar) return
    addMealLog({ patientId: patient.id, meal, note: note.trim() || undefined, photo: photo?.thumbnail, analysis: analysis ?? undefined })
    toast.success(`${meal} salvo no diário`)
    aoFechar()
  }

  return (
    <dialog ref={dialogo.ref} onCancel={dialogo.onCancel} aria-labelledby="nova-titulo" onPaste={handlePaste} className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-canvas p-0 text-ink backdrop:bg-transparent open:flex">
      {campos}
      <header className="flex shrink-0 items-center gap-2 border-b border-line/60 px-2 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2">
        <button type="button" data-autofocus onClick={aoFechar} aria-label="Cancelar e fechar" title="Cancelar" className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-brand-50 hover:text-ink">
          <X className="size-5" aria-hidden />
        </button>
        <h2 id="nova-titulo" className="font-display text-xl font-medium text-brand-900">
          Nova refeição
        </h2>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto grid max-w-lg gap-5 px-4 py-4">
          {photo ? (
            <div className="relative overflow-hidden rounded-3xl bg-brand-50 shadow-card">
              <img src={photo.forAnalysis} alt="Foto escolhida da refeição" className="max-h-[42dvh] w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-linear-to-t from-black/55 to-transparent p-3 pt-10">
                <button type="button" onClick={escolher.camera} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-black/45 px-3.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-black/60">
                  <Camera className="size-4" aria-hidden />
                  Tirar outra
                </button>
                <button type="button" onClick={escolher.galeria} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-black/45 px-3.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-black/60">
                  <RefreshCw className="size-4" aria-hidden />
                  Trocar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line ring-inset">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <PenLine className="size-5" aria-hidden />
              </span>
              <p className="text-sm text-muted">Registro sem foto. Se quiser, ainda dá para <button type="button" onClick={escolher.camera} className="cursor-pointer font-semibold text-brand-700 underline underline-offset-2">tirar</button> ou <button type="button" onClick={escolher.galeria} className="cursor-pointer font-semibold text-brand-700 underline underline-offset-2">escolher uma foto</button>.</p>
            </div>
          )}

          <fieldset>
            <legend className="mb-2.5 text-sm font-bold">Qual refeição?</legend>
            <div className="grid grid-cols-3 gap-2">
              {mealOptions.map((option) => {
                const Icon = mealIcon(option)
                const marcado = meal === option
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={marcado}
                    onClick={() => setMeal(option)}
                    className={`flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-1.5 py-2 text-center text-xs leading-tight font-semibold ring-1 transition-colors ring-inset ${
                      marcado ? 'bg-fill text-white ring-fill' : 'bg-surface text-ink ring-line hover:bg-brand-50'
                    }`}
                  >
                    <Icon className={`size-5 ${marcado ? '' : 'text-brand-700'}`} aria-hidden />
                    {option}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="grid gap-2">
            <span className="text-sm font-bold">
              Como foi esse momento? <span className="font-normal text-muted">{photo ? '(opcional)' : ''}</span>
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Com fome, com pressa, com companhia, onde comeu…"
              className="w-full resize-none rounded-2xl bg-surface px-4 py-3 text-sm ring-1 ring-line outline-none ring-inset placeholder:text-muted/70 focus:ring-2 focus:ring-brand-700"
            />
          </label>

          {photo && (
            <div className="rounded-3xl bg-surface p-4 ring-1 ring-line ring-inset">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Sparkles className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">Nutrientes com IA</p>
                  <p className="text-xs text-muted">{aiReason ?? 'Uma estimativa a partir da foto. A foto é enviada para o Google (Gemini); não fotografe pessoas nem documentos.'}</p>
                </div>
              </div>
              {analysis && (
                <div className="mt-3">
                  <MealAnalysisView analysis={analysis} />
                </div>
              )}
              {!aiReason && (
                <button
                  type="button"
                  onClick={() => void analyze()}
                  disabled={analyzing}
                  className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-50 text-sm font-bold text-brand-900 hover:bg-brand-100 disabled:opacity-60"
                >
                  {analyzing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
                  {analyzing ? 'Calculando…' : analysis ? 'Calcular de novo' : 'Calcular nutrientes'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-line/60 bg-surface/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto max-w-lg">
          <button
            type="button"
            onClick={save}
            disabled={!podeSalvar}
            className="inline-flex h-13 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-fill text-base font-bold text-white shadow-card hover:bg-fill-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Save className="size-5" aria-hidden />
            Salvar no diário
          </button>
          {!podeSalvar && <p className="mt-1.5 text-center text-xs text-muted">Escreva como foi para salvar sem foto.</p>}
        </div>
      </footer>
    </dialog>
  )
}

/**
 * Junta os passos: guarda a foto escolhida e abre a folha ou a tela da foto conforme o endereço.
 * Também recebe a foto compartilhada de outro app (o service worker deixa no cache).
 */
export function useNovaRefeicao() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [photo, setPhoto] = useState<Photo | null>(null)
  // A tela da foto entra no histórico; ao fechar, volta uma tela (menos a da foto compartilhada, que entra no lugar).
  const empurrou = useRef(false)
  const folhaAberta = searchParams.get('registrar') === '1'
  const telaAberta = searchParams.get('nova') === '1'

  // Voltar do celular fechou a tela da foto: a foto escolhida é descartada.
  useEffect(() => {
    if (!telaAberta) setPhoto(null)
  }, [telaAberta])

  function abrirTela() {
    if (telaAberta) return
    // Vinda da folha, ela sai do histórico; assim o voltar do celular fecha a foto e fica no diário.
    if (folhaAberta) setSearchParams({ aba: 'diario' }, { replace: true })
    empurrou.current = true
    setSearchParams({ aba: 'diario', nova: '1' })
  }
  function fechar() {
    if (telaAberta && empurrou.current) navigate(-1)
    else setSearchParams({ aba: 'diario' }, { replace: true })
    empurrou.current = false
  }

  async function aoEscolher(fonte: Blob | null) {
    if (!fonte) {
      setPhoto(null)
      abrirTela()
      return
    }
    try {
      setPhoto(await preparePhoto(fonte))
      abrirTela()
    } catch (error) {
      toast.error((error as Error).message || 'Não deu para abrir essa foto.')
    }
  }

  useEffect(() => {
    if (searchParams.get('compartilhado') !== '1' || !('caches' in window)) return
    void (async () => {
      const cache = await caches.open(SHARED_PHOTO.cache)
      const response = await cache.match(SHARED_PHOTO.path)
      if (response) {
        setPhoto(await preparePhoto(await response.blob()).catch(() => null))
        await cache.delete(SHARED_PHOTO.path)
        setSearchParams({ aba: 'diario', nova: '1' }, { replace: true })
      } else setSearchParams({ aba: 'diario' }, { replace: true })
    })()
  }, [searchParams, setSearchParams])

  return { photo, folhaAberta, telaAberta, aoEscolher, fechar }
}
