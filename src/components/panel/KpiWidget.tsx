import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { InfoTooltip } from '../ui'
import { cn } from '../../lib/utils'

const toneStyles = {
  primary: 'border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/30 dark:text-primary-200',
  teal: 'border-teal-100 bg-teal-50 text-teal-600 dark:border-teal-900 dark:bg-teal-900/30 dark:text-teal-300',
  gold: 'border-gold-200 bg-gold-50 text-gold-600 dark:border-gold-700/40 dark:bg-gold-700/15 dark:text-gold-300',
  cyan: 'border-cyan-100 bg-cyan-50 text-cyan-600 dark:border-cyan-900 dark:bg-cyan-900/30 dark:text-cyan-300',
  slate: 'border-border bg-muted text-muted-foreground',
} as const

export function KpiWidget({
  label,
  value,
  unit,
  change,
  changeSuffix = 'pp',
  invertChange = false,
  caption,
  tooltip,
  sparkline,
  icon: Icon,
  tone = 'primary',
  empty,
}: {
  label: string
  value: string | null
  unit?: string
  change?: number | null
  changeSuffix?: 'pp' | '%'
  invertChange?: boolean
  caption?: string
  tooltip: string
  sparkline?: (number | null)[]
  icon: LucideIcon
  tone?: keyof typeof toneStyles
  empty?: string
}) {
  const isPositive = change !== null && change !== undefined ? (invertChange ? change < 0 : change > 0) : null
  const isNegative = change !== null && change !== undefined ? (invertChange ? change > 0 : change < 0) : null
  const points = (sparkline ?? []).filter((value): value is number => value !== null && !Number.isNaN(value))

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-soft transition duration-200 hover:border-primary-200/70 hover:shadow-elevated">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1">
          <p className="text-[10px] font-semibold uppercase leading-4 tracking-[0.08em] text-muted-foreground">{label}</p>
          <InfoTooltip label={tooltip} />
        </div>
        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md border', toneStyles[tone])}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          {value === null ? (
            <p className="font-display text-lg font-semibold text-muted-foreground">Brak danych</p>
          ) : (
            <p className="font-display text-[26px] font-semibold leading-none tracking-tight">
              {value}
              {unit ? <span className="ml-1 text-[11px] font-medium text-muted-foreground">{unit}</span> : null}
            </p>
          )}
        </div>
        <Sparkline points={points} tone={tone} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {change !== null && change !== undefined ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold',
              isPositive && 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
              isNegative && 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-300',
              !isPositive && !isNegative && 'bg-muted text-muted-foreground',
            )}
          >
            {change > 0 ? <ArrowUpRight className="h-2.5 w-2.5" /> : change < 0 ? <ArrowDownRight className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
            {Math.abs(change).toLocaleString('pl-PL', { maximumFractionDigits: 0 })}
            {changeSuffix}
          </span>
        ) : null}
        <span className="text-[9px] leading-4 text-muted-foreground">{caption ?? (change === null ? 'brak porównania' : '')}</span>
      </div>
      {empty && value === null ? <p className="mt-1 text-[9px] leading-4 text-muted-foreground">{empty}</p> : null}
    </div>
  )
}

function Sparkline({ points, tone }: { points: number[]; tone: keyof typeof toneStyles }) {
  if (points.length < 2) {
    return (
      <svg viewBox="0 0 64 24" className="h-6 w-16 opacity-40" aria-hidden="true">
        <line x1="2" y1="16" x2="62" y2="16" stroke="currentColor" strokeDasharray="3 3" className="text-muted-foreground" />
      </svg>
    )
  }
  const max = Math.max(...points)
  const min = Math.min(...points)
  const range = max - min || 1
  const coordinates = points
    .map((value, index) => {
      const x = (index / (points.length - 1)) * 60 + 2
      const y = 20 - ((value - min) / range) * 16
      return `${x},${y}`
    })
    .join(' ')
  const color =
    tone === 'teal' ? '#14B8A6' : tone === 'gold' ? '#F5B942' : tone === 'cyan' ? '#38BDF8' : '#1689AD'
  return (
    <svg viewBox="0 0 64 24" className="h-6 w-16" aria-hidden="true">
      <polyline points={coordinates} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      <circle
        cx={60 + 2}
        cy={20 - ((points[points.length - 1] - min) / range) * 16}
        r="2"
        fill={color}
      />
    </svg>
  )
}