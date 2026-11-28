import { formatDate, formatShortDate } from '@nutri/nucleo/dates'
import { formatNumber } from '@nutri/nucleo/text'
import type { Measurement } from '@nutri/nucleo/types'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '../ui/EmptyState'

interface Point {
  date: string
  value: number
}

function ChartTooltip({ active, payload, unit }: { active?: boolean; payload?: { payload: Point }[]; unit: string }) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-xl bg-fill px-3 py-2 text-white shadow-xl">
      <p className="text-sm font-bold tabular-nums">
        {formatNumber(point.value)} {unit}
      </p>
      <p className="text-xs text-white/75">{formatShortDate(point.date)}</p>
    </div>
  )
}

export function EvolutionChart({ measurements, valueKey, unit }: { measurements: Measurement[]; valueKey: string; unit: string }) {
  const data: Point[] = measurements
    .filter((m) => m.values[valueKey] !== undefined)
    .map((m) => ({ date: m.date, value: m.values[valueKey] as number }))
    .sort((a, b) => a.date.localeCompare(b.date))

  if (data.length === 0) return <EmptyState title="Sem valores registrados" />

  const values = data.map((point) => point.value)
  // Eixo com intervalos iguais e folga acima e abaixo da linha.
  const lowest = Math.floor(Math.min(...values)) - 1
  const step = Math.max(1, Math.ceil((Math.max(...values) - Math.min(...values) + 2) / 4))
  const yTicks = [0, 1, 2, 3, 4].map((i) => lowest + i * step)
  const tick = { fill: 'var(--color-muted)', fontSize: 12 }
  const fillId = `preenchimento-${valueKey}`

  return (
    <div className="h-64 px-3 md:px-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-brand-300)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--color-brand-300)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis dataKey="date" tickFormatter={(value: string) => formatDate(value, 'MMM/yy')} tick={tick} tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis domain={[yTicks[0], yTicks[4]]} ticks={yTicks} tickFormatter={(value: number) => `${value} ${unit}`} tick={tick} tickLine={false} axisLine={false} width={52} />
          <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ stroke: 'var(--color-brand-300)', strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--color-brand-700)"
            strokeWidth={2}
            fill={`url(#${fillId})`}
            dot={{ r: 4, fill: 'var(--color-brand-700)', stroke: 'var(--color-surface)', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: 'var(--color-brand-700)', stroke: 'var(--color-surface)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
