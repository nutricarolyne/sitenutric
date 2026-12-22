import { formatShortDate } from '@nutri/nucleo/dates'
import { faixaDeGanho, fonteDaFaixa, gestacaoHoje, momentoDaPaciente, type Momento } from '@nutri/nucleo/gestacao'
import { formatNumber } from '@nutri/nucleo/text'
import type { Patient } from '@nutri/nucleo/types'
import { Baby, HeartHandshake, Lightbulb } from 'lucide-react'
import { useAppData } from '../../data/store'
import { SectionCard } from '../ui/Card'

// Gestante, amamentando ou tentando engravidar: o atendimento muda, então a ficha mostra isso em destaque.

export function useMomento(patient: Patient) {
  const { patientLogs } = useAppData()
  return momentoDaPaciente(patient.record, patientLogs, patient.id)
}

/** Ganho de peso desde o peso pré-gestacional, com a faixa recomendada pelo IMC de antes. */
export function ganhoNaGestacao(patient: Patient) {
  const pre = Number(String(patient.record['mulher.gestAtual.pesoPre'] ?? '').replace(',', '.'))
  if (!pre) return undefined
  const ultima = [...patient.measurements].filter((m) => m.values.peso).sort((a, b) => b.date.localeCompare(a.date))[0]
  const altura = ultima?.values.altura ?? (patient.heightCm ? patient.heightCm / 100 : undefined)
  const imcPre = altura ? pre / altura ** 2 : undefined
  return {
    pre,
    imcPre,
    faixa: imcPre ? faixaDeGanho(imcPre) : undefined,
    ganho: ultima?.values.peso !== undefined ? (ultima.values.peso as number) - pre : undefined,
    em: ultima?.date,
  }
}

const kg = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${formatNumber(Math.abs(Math.round(n * 10) / 10))} kg`

export function rotuloDoMomento(momento?: Momento) {
  if (!momento) return undefined
  if (momento.tipo === 'amamentando') return 'Amamentando'
  if (momento.tipo === 'tentante') return 'Tentando engravidar'
  const hoje = gestacaoHoje(momento.dum)
  return hoje ? `Gestante · ${hoje.weeks}s ${hoje.days}d · ${hoje.trimestre}º tri` : 'Gestante'
}

/** Selo do topo da ficha. */
export function MomentoBadge({ patient }: { patient: Patient }) {
  const rotulo = rotuloDoMomento(useMomento(patient))
  if (!rotulo) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-brand-700">
      <Baby className="size-3.5" aria-hidden />
      {rotulo}
    </span>
  )
}

const lembretes: Record<Momento['tipo'], string[]> = {
  gestante: [
    'Conferir os suplementos prescritos no pré-natal (ácido fólico, ferro e outros) e se estão sendo tomados.',
    'Segurança dos alimentos: nada de carnes, ovos ou peixes crus ou malpassados; leite e queijos só pasteurizados; frutas e verduras bem lavadas (toxoplasmose).',
    'Álcool: nenhum. Cafeína: até 200 mg por dia (cerca de 2 xícaras pequenas de café coado).',
    'Na gestação, acompanhar por peso e circunferências: a bioimpedância não é indicada.',
    'Náuseas e azia costumam melhorar com refeições menores e mais frequentes.',
  ],
  tentante: [
    'Ácido fólico: o ideal é começar pelo menos 30 dias antes de engravidar. Conferir se já foi prescrito.',
    'Tentando há 12 meses ou mais (6 meses, a partir dos 35 anos): vale orientar a investigação com o médico.',
    'Álcool e cigarro atrapalham a fertilidade; cafeína com moderação.',
    'Ciclos irregulares merecem atenção (SOP, tireoide, peso). O app da paciente mostra a duração dos ciclos que ela registra.',
  ],
  amamentando: [
    'Na amamentação, a necessidade de energia e de água aumenta: evitar dietas muito restritivas.',
    'Conferir os suplementos que continuam após o parto.',
  ],
}

/** Cartão no alto da aba Mulher: datação, trimestre, ganho de peso e lembretes do momento. */
export function PainelDoMomento({ patient }: { patient: Patient }) {
  const momento = useMomento(patient)
  if (!momento) return null
  const hoje = momento.tipo === 'gestante' ? gestacaoHoje(momento.dum) : undefined
  const ganho = momento.tipo === 'gestante' ? ganhoNaGestacao(patient) : undefined
  const titulo = momento.tipo === 'gestante' ? 'Acompanhamento da gestação' : momento.tipo === 'tentante' ? 'Tentando engravidar' : 'Pós-parto e amamentação'

  return (
    <SectionCard title={titulo} icon={momento.tipo === 'gestante' ? Baby : HeartHandshake}>
      <div className="grid gap-4 px-5 pb-5 md:px-6">
        {momento.tipo === 'gestante' && (
          <>
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Dado rotulo="Idade gestacional" valor={hoje ? `${hoje.weeks}s ${hoje.days}d` : '—'} dica={hoje ? `${hoje.trimestre}º trimestre` : 'Falta a DUM ou o ultrassom'} />
              <Dado
                rotulo="Data provável do parto"
                valor={hoje ? formatShortDate(hoje.dueDate) : '—'}
                dica={momento.pelo === 'ultrassom' ? 'Pelo ultrassom' : momento.pelo === 'dum' ? 'Pela DUM' : undefined}
              />
              <Dado
                rotulo="IMC pré-gestacional"
                valor={ganho?.imcPre ? formatNumber(Math.round(ganho.imcPre * 10) / 10) : '—'}
                dica={ganho?.faixa?.estado ?? (ganho ? 'Falta a altura' : 'Falta o peso pré-gestacional')}
              />
              <Dado
                rotulo="Ganho até agora"
                valor={ganho?.ganho !== undefined ? kg(ganho.ganho) : '—'}
                dica={ganho?.faixa ? `Faixa para a gestação toda: ${formatNumber(ganho.faixa.min)} a ${formatNumber(ganho.faixa.max)} kg` : undefined}
              />
            </dl>
            {ganho?.faixa && ganho.ganho !== undefined && ganho.ganho > ganho.faixa.max && (
              <p className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">O ganho já passou da faixa recomendada para a gestação inteira.</p>
            )}
            {!hoje && <p className="text-sm text-muted">Preencha a DUM ou os dados do ultrassom em "Gestação atual", logo abaixo.</p>}
            {ganho?.faixa && <p className="text-xs text-muted">Faixa de ganho: {fonteDaFaixa}.</p>}
          </>
        )}

        {momento.tipo === 'tentante' && <DadosDaTentante record={patient.record} />}

        <div className="rounded-2xl bg-canvas/70 p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-bold">
            <Lightbulb className="size-4 text-brand-700" aria-hidden />
            Para lembrar na consulta
          </p>
          <ul className="grid list-disc gap-1.5 pl-5 text-sm">
            {lembretes[momento.tipo].map((texto) => (
              <li key={texto}>{texto}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Lembretes gerais de apoio. A conduta é sempre da nutricionista, junto com o pré-natal.</p>
        </div>
      </div>
    </SectionCard>
  )
}

function Dado({ rotulo, valor, dica }: { rotulo: string; valor: string; dica?: string }) {
  return (
    <div className="rounded-2xl bg-canvas/70 p-3">
      <dt className="text-xs font-semibold text-muted">{rotulo}</dt>
      <dd className="mt-1 text-xl font-bold tabular-nums">{valor}</dd>
      {dica && <dd className="mt-0.5 text-xs leading-snug text-muted">{dica}</dd>}
    </div>
  )
}

function DadosDaTentante({ record }: { record: Patient['record'] }) {
  const meses = Number(record['mulher.fert.meses'] ?? '')
  const ciclo = [record['mulher.fert.ciclo'], record['mulher.fert.duracao'] && `${record['mulher.fert.duracao']} dias`].filter(Boolean).join(' · ')
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <Dado rotulo="Tentando há" valor={meses ? `${meses} ${meses === 1 ? 'mês' : 'meses'}` : '—'} dica={meses >= 12 ? 'Já merece investigação' : undefined} />
      <Dado rotulo="Ciclo" valor={ciclo || '—'} />
      <Dado rotulo="Ácido fólico" valor={record['mulher.fert.acidoFolico'] ?? '—'} dica={record['mulher.fert.acidoFolico'] === 'Não' ? 'Ainda não toma' : undefined} />
    </dl>
  )
}
