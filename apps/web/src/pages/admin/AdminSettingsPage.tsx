import { toDateInput } from '@nutri/nucleo/dates'
import { conectado } from '../../data/nuvem'
import type { SiteSettings } from '@nutri/nucleo/types'
import { Download, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SectionCard } from '../../components/ui/Card'
import { useConfirm } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { signature, useProfile } from '../../data/profile'
import { useAppData } from '../../data/store'

type ToggleKey = keyof SiteSettings

const settingsList: { key: ToggleKey; label: string; hint: string }[] = [
  { key: 'patientSignUp', label: 'Pacientes podem criar conta', hint: 'Desligado, só a nutricionista libera o acesso pela ficha da paciente.' },
  { key: 'mealAnalysis', label: 'Análise de prato com IA', hint: 'Pacientes calculam os nutrientes da foto da refeição no diário. Precisa da chave do Google Gemini em Funções e APIs; o uso segue o plano da conta no Google AI Studio.' },
]

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (checked: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-3.5 md:px-6">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="mt-0.5 text-sm text-muted">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${checked ? 'bg-fill' : 'bg-line'}`}
      >
        <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  )
}

export function AdminSettingsPage() {
  const { settings, updateSettings, resetDemo, ...data } = useAppData()
  const confirm = useConfirm()
  const nutritionist = useProfile()

  /** Arquivo com tudo o que está salvo neste navegador, para guardar ou conferir. */
  function downloadCopy() {
    const { patients, appointments, plans, sectionTemplates, foods, accounts } = data
    const blob = new Blob([JSON.stringify({ patients, appointments, plans, sectionTemplates, foods, accounts, settings }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `painel-carolyne-${toDateInput(new Date())}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url))
  }

  return (
    <>
      <PageHeader title="Configurações" subtitle="Regras de cadastro e os dados deste navegador." />
      <div className="grid gap-4">
        <SectionCard title="Cadastro">
          <div className="divide-y divide-line">
            {settingsList.map(({ key, label, hint }) => (
              <Switch key={key} checked={settings[key]} onChange={(checked) => updateSettings({ [key]: checked })} label={label} hint={hint} />
            ))}
            <div className="px-5 py-3.5 md:px-6">
              <p className="font-semibold">Nutricionista do site</p>
              <p className="mt-0.5 text-sm text-muted">{signature(nutritionist)}. Recebe todas as pacientes que chegam pela página principal, pelo pré-cadastro e pelo Criar conta.</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Dados">
          <div className="divide-y divide-line">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 md:px-6">
              <div>
                <p className="font-semibold">Baixar uma cópia</p>
                <p className="mt-0.5 text-sm text-muted">Arquivo com contas, pacientes, dietas e consultas deste navegador. Inclui as senhas de teste.</p>
              </div>
              <Button variant="secondary" onClick={downloadCopy}>
                <Download className="size-4" aria-hidden />
                Baixar cópia
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 md:px-6">
              <div>
                <p className="font-semibold">Restaurar dados de exemplo</p>
                <p className="mt-0.5 text-sm text-muted">Apaga contas, pacientes e consultas criadas neste navegador.</p>
              </div>
              <Button variant="secondary" disabled={conectado} title={conectado ? 'Com o banco de verdade os exemplos não são restaurados.' : undefined} onClick={async () => (await confirm({ title: 'Restaurar os dados de exemplo?', message: 'Apaga tudo o que foi criado neste navegador: contas, pacientes, dietas e consultas.', confirmLabel: 'Apagar e restaurar', danger: true })) && resetDemo()}>
                <RotateCcw className="size-4" aria-hidden />
                Restaurar exemplo
              </Button>
            </div>
          </div>
        </SectionCard>
      </div>
    </>
  )
}
