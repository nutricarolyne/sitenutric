import { ExternalLink, KeyRound, Save, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { conectado } from '../../data/nuvem'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { SectionCard } from '../ui/Card'
import { useConfirm } from '../ui/ConfirmDialog'
import { inputClass } from '../ui/Field'

// Modo de teste: envia chaves de API direto para o arquivo apps/web/.env.local deste computador, pela rota /api/chaves.
// A tela nunca recebe a chave de volta: só se ela existe e os últimos 4 caracteres.
// Com o Supabase, as chaves ficam nos segredos das funções do servidor e não passam por esta tela.

/** Segredos que as funções do Supabase usam (o nome é o que vai em Edge Functions → Secrets). */
const segredosDoSupabase = [
  { name: 'GOOGLE_PLACES_API_KEY', label: 'Avaliações do Google', help: 'Chave da Places API (New), no Google Cloud.' },
  { name: 'GEMINI_API_KEY', label: 'Análise de prato com IA', help: 'Chave do Google Gemini, criada no Google AI Studio. Opcional: GEMINI_MODEL troca o modelo.' },
]

/** Página de segredos do projeto no painel do Supabase, montada a partir do endereço público do projeto. */
const projetoSupabase = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1]
const linkDosSegredos = projetoSupabase ? `https://supabase.com/dashboard/project/${projetoSupabase}/functions/secrets` : 'https://supabase.com/dashboard'

function SupabaseSecretsCard() {
  return (
    <SectionCard title="Chaves de API" action={<KeyRound className="size-4 text-muted" aria-hidden />}>
      <p className="px-5 pb-2 text-sm text-muted md:px-6">
        No site publicado, as chaves ficam nos segredos das funções do servidor, no painel do Supabase. Por segurança elas não passam por esta tela: o
        resultado aparece em Serviços e APIs, logo abaixo.
      </p>
      <ul className="divide-y divide-line">
        {segredosDoSupabase.map((item) => (
          <li key={item.name} className="grid gap-0.5 px-5 py-3 md:px-6">
            <span className="font-semibold">{item.label}</span>
            <span className="text-sm text-muted">
              <code className="text-xs">{item.name}</code> · {item.help}
            </span>
          </li>
        ))}
      </ul>
      <div className="px-5 pt-1 pb-4 md:px-6">
        <a href={linkDosSegredos} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          Abrir os segredos no Supabase
          <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </div>
    </SectionCard>
  )
}

interface KeyStatus {
  name: string
  label: string
  help: string
  /** false: configuração comum, como o nome do modelo, mostrada por inteiro. */
  secret: boolean
  configured: boolean
  /** Final da chave secreta, ou o valor inteiro quando não é secreta. */
  ending?: string
}

type Load = { state: 'carregando' } | { state: 'pronto'; keys: KeyStatus[] } | { state: 'fora' } | { state: 'sem-servidor' }

const errorMessages: Record<string, string> = {
  'valor-invalido': 'A chave tem caracteres que não costumam aparecer em chaves. Confira se copiou só a chave.',
  'so-neste-computador': 'Só funciona no computador onde o site está rodando.',
}

/** Lê (sem init) ou grava (com init) as chaves. Ao gravar, erro vira exceção com a mensagem para a tela. */
async function request(init?: RequestInit): Promise<Load> {
  let response: Response
  try {
    response = await fetch('/api/chaves', { cache: 'no-store', ...init })
  } catch {
    if (init) throw new Error('Não deu para falar com o servidor do site. Confira se ele está ligado.')
    return { state: 'sem-servidor' }
  }
  if (response.status === 403) return { state: 'fora' }
  if (!response.headers.get('content-type')?.includes('application/json')) return { state: 'sem-servidor' }
  const body = await response.json()
  if (!response.ok) throw new Error(errorMessages[body.error] ?? 'Não deu para salvar a chave.')
  return { state: 'pronto', keys: body as KeyStatus[] }
}

function KeyForm({ item, onChange }: { item: KeyStatus; onChange: (load: Load) => void }) {
  const confirm = useConfirm()
  const [busy, setBusy] = useState(false)

  async function save(value: string) {
    setBusy(true)
    try {
      onChange(await request({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: item.name, value }) }))
      toast.success(value ? 'Chave salva' : 'Chave removida')
      return true
    } catch (error) {
      toast.error((error as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const value = String(new FormData(form).get('valor') ?? '').trim()
    if (await save(value)) form.reset()
  }

  const inputId = `chave-${item.name}`
  return (
    <form onSubmit={handleSubmit} className="grid gap-2 px-5 py-3.5 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="font-semibold">
          {item.label}
        </label>
        {item.configured ? (
          <Badge tone="good">{item.secret ? `Configurada ${item.ending}` : `Usando ${item.ending}`}</Badge>
        ) : (
          <Badge tone="neutral">{item.secret ? 'Não configurada' : 'Usando o padrão'}</Badge>
        )}
      </div>
      <p className="text-sm text-muted">{item.help}</p>
      <div className="flex flex-wrap gap-2">
        <input
          id={inputId}
          name="valor"
          type={item.secret ? 'password' : 'text'}
          required
          autoComplete="off"
          spellCheck={false}
          minLength={item.secret ? 10 : 2}
          placeholder={item.secret ? (item.configured ? 'Cole a nova chave para trocar' : 'Cole a chave aqui') : 'Nome do modelo'}
          className={`${inputClass} min-w-56 flex-1 ${item.secret ? 'font-mono' : ''}`}
        />
        <Button type="submit" disabled={busy}>
          <Save className="size-4" aria-hidden />
          Salvar
        </Button>
        {item.configured && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={async () => {
              const ok = await confirm({ title: `Remover a chave de ${item.label}?`, message: 'O recurso que depende dela para de funcionar até uma chave nova ser salva.', confirmLabel: 'Remover', danger: true })
              if (ok) await save('')
            }}
          >
            <Trash2 className="size-4" aria-hidden />
            Remover
          </Button>
        )}
      </div>
    </form>
  )
}

/** Cartão de chaves de API. onChange avisa a tela para verificar os serviços de novo. */
export function ApiKeysCard({ onChange }: { onChange: () => void }) {
  return conectado ? <SupabaseSecretsCard /> : <LocalKeysCard onChange={onChange} />
}

function LocalKeysCard({ onChange }: { onChange: () => void }) {
  const [load, setLoad] = useState<Load>({ state: 'carregando' })

  useEffect(() => {
    void request().then(setLoad)
  }, [])

  const update = useCallback(
    (next: Load) => {
      setLoad(next)
      onChange()
    },
    [onChange],
  )

  return (
    <SectionCard title="Chaves de API" action={<KeyRound className="size-4 text-muted" aria-hidden />}>
      <p className="px-5 pb-2 text-sm text-muted md:px-6">
        A chave vai direto para o arquivo <code className="text-xs">apps/web/.env.local</code> deste computador. Ela não volta para a tela, não vai para o navegador de quem visita o site e só pode ser trocada daqui.
      </p>
      {load.state === 'carregando' && <p className="px-5 pb-3 text-sm text-muted md:px-6">Carregando…</p>}
      {load.state === 'fora' && (
        <p className="mx-5 mb-3 rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn md:mx-6">
          Por segurança, as chaves só podem ser vistas e trocadas no computador onde o site está rodando, pelo endereço <strong>http://localhost:5173</strong>.
        </p>
      )}
      {load.state === 'sem-servidor' && (
        <p className="mx-5 mb-3 rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn md:mx-6">As chaves só podem ser configuradas com o servidor do site ligado (npm run dev).</p>
      )}
      {load.state === 'pronto' && (
        <div className="divide-y divide-line">
          {load.keys.map((item) => (
            <KeyForm key={item.name} item={item} onChange={update} />
          ))}
        </div>
      )}
    </SectionCard>
  )
}
