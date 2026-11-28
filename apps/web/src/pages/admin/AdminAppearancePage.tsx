import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { SectionCard } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { palettes } from '../../config/palettes'
import { setAppearance, useAppearance, type DefaultTheme } from '../../lib/appearance'
import { conectado, mensagemDeErro, salvarAparencia } from '../../data/nuvem'
import { applyDefaultTheme, forgetSavedTheme, hasSavedTheme } from '../../lib/theme'

const themeOptions: { value: DefaultTheme; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Seguir o aparelho', icon: Monitor },
]

function Preview() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-canvas p-4 ring-1 ring-line ring-inset">
      <Button size="sm">Agendar consulta</Button>
      <Button size="sm" variant="secondary">
        Ver dieta
      </Button>
      <span className="text-sm font-semibold text-brand-700 underline">Um link</span>
      <span className="rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-900">Destaque</span>
      <Badge tone="good">Ativa</Badge>
    </div>
  )
}

export function AdminAppearancePage() {
  const appearance = useAppearance()
  const [ownTheme, setOwnTheme] = useState(hasSavedTheme)

  function choosePalette(id: (typeof palettes)[number]['id'], label: string) {
    if (id === appearance.palette) return
    setAppearance({ palette: id })
    if (conectado) void salvarAparencia(id, appearance.defaultTheme).catch((error) => toast.error(mensagemDeErro(error)))
    toast.success(`Paleta ${label} aplicada`)
  }

  function chooseTheme(value: DefaultTheme) {
    setAppearance({ defaultTheme: value })
    if (conectado) void salvarAparencia(appearance.palette, value).catch((error) => toast.error(mensagemDeErro(error)))
    applyDefaultTheme(value)
    toast.success('Tema padrão salvo')
  }

  return (
    <>
      <PageHeader title="Aparência" subtitle="Cores e tema do site, da página principal ao painel." />
      {!conectado && <p className="mb-4 rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn">No modo de teste, a aparência vale só para este navegador. Com o servidor, vale para todo mundo.</p>}

      <div className="grid gap-4">
        <SectionCard title="Paleta de cores">
          <div role="radiogroup" aria-label="Paleta de cores" className="grid gap-3 px-5 pb-3 sm:grid-cols-2 md:px-6">
            {palettes.map(({ id, label, description, swatches }) => {
              const selected = appearance.palette === id
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => choosePalette(id, label)}
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl p-4 text-left transition-colors ${
                    selected ? 'bg-brand-50 ring-2 ring-brand-700' : 'ring-1 ring-line ring-inset hover:bg-canvas'
                  }`}
                >
                  <span className="flex shrink-0 -space-x-2" aria-hidden>
                    {swatches.map((color) => (
                      <span key={color} className="size-8 rounded-full ring-2 ring-surface" style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{label}</span>
                    <span className="block text-sm text-muted">{description}</span>
                  </span>
                  {selected && <Check className="size-5 shrink-0 text-brand-700" aria-hidden />}
                </button>
              )
            })}
          </div>
          <div className="px-5 pb-3 md:px-6">
            <p className="mb-2 text-xs font-semibold text-muted">Como fica</p>
            <Preview />
          </div>
        </SectionCard>

        <SectionCard title="Tema padrão">
          <div className="px-5 pb-3 md:px-6">
            <p className="mb-3 text-sm text-muted">Para quem ainda não escolheu no botão de sol e lua.</p>
            <div role="radiogroup" aria-label="Tema padrão" className="grid gap-2 sm:grid-cols-3">
              {themeOptions.map(({ value, label, icon: Icon }) => {
                const selected = appearance.defaultTheme === value
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => chooseTheme(value)}
                    className={`flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
                      selected ? 'bg-fill text-white' : 'text-muted ring-1 ring-line ring-inset hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </button>
                )
              })}
            </div>
            {ownTheme && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-sm">
                <span className="text-muted">Neste navegador vale a sua escolha no botão de sol e lua.</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    forgetSavedTheme(appearance.defaultTheme)
                    setOwnTheme(false)
                  }}
                >
                  Usar o padrão
                </Button>
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    </>
  )
}
