import { useTheme } from '../../context/ThemeContext'
import type { DemoMetrics } from '../../data/demo'
import { errorCategoryColors, errorCategoryLabels } from '../../data/demo'
import type { ErrorBreakdown, School } from '../../types'
import { formatNumber, formatPercent, formatSeconds } from '../../lib/utils'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const tooltipStyle = {
  borderRadius: 10,
  border: '1px solid #E2E8F0',
  boxShadow: '0 12px 30px -12px rgba(15,23,42,.25)',
  fontSize: 11,
  color: '#142033',
  background: '#fff',
  padding: '8px 10px',
}

export function OrderTrendChart({ data, light = false }: { data: DemoMetrics['roundSeries']; light?: boolean }) {
  const { theme } = useTheme()
  const grid = theme === 'dark' && !light ? '#24364D' : '#EEF2F7'
  const tick = theme === 'dark' && !light ? '#94A3B8' : '#64748B'
  return (
    <div role="img" aria-label="Wykres liniowy poprawności kolejności działań w kolejnych rundach pilotażu">
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis domain={[50, 100]} tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [`${Number(value).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%`, 'Kolejność działań']}
          />
          <Line type="monotone" dataKey="order" stroke="#1689AD" strokeWidth={2.4} dot={{ r: 3, fill: '#1689AD', strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function TimeTrendChart({ data, light = false }: { data: DemoMetrics['roundSeries']; light?: boolean }) {
  const { theme } = useTheme()
  const grid = theme === 'dark' && !light ? '#24364D' : '#EEF2F7'
  const tick = theme === 'dark' && !light ? '#94A3B8' : '#64748B'
  return (
    <div role="img" aria-label="Wykres liniowy średniego czasu konstrukcji poprawnego równania w sekundach">
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} unit=" s" />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => [`${Math.round(Number(value))} s`, 'Średni czas ruchu']}
          />
          <Line type="monotone" dataKey="avgTime" stroke="#14B8A6" strokeWidth={2.4} dot={{ r: 3, fill: '#14B8A6', strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ClassActivityChart({ data }: { data: DemoMetrics['classActivity'] }) {
  const { theme } = useTheme()
  const tick = theme === 'dark' ? '#94A3B8' : '#64748B'
  const grid = theme === 'dark' ? '#24364D' : '#EEF2F7'
  const chartData = data.map((item) => ({ ...item, label: combinedLabel(item.name) }))
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value) => [formatNumber(Number(value)), 'Poprawne równania']}
          labelFormatter={(label) => `Klasa ${label}`}
        />
        <Bar dataKey="correct" radius={[4, 4, 0, 0]} fill="#38BDF8" isAnimationActive={false}>
          {chartData.map((entry, index) => (
            <Cell key={entry.classId} fill={index === 0 ? '#1689AD' : '#38BDF8'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function combinedLabel(label: string) {
  return label.replace('SP-01', 'SP1').replace('SP-02', 'SP2').replace('LO-01', 'LO1').replace('LO-02', 'LO2')
}

export function ErrorDonutChart({ errors }: { errors: ErrorBreakdown }) {
  const total = Object.values(errors).reduce((sum, value) => sum + value, 0)
  const data = (Object.keys(errors) as (keyof ErrorBreakdown)[])
    .map((key) => ({
      name: errorCategoryLabels[key],
      key,
      value: errors[key],
      color: errorCategoryColors[key],
    }))
    .filter((item) => item.value > 0)

  if (!total) {
    return <div className="flex h-[220px] items-center justify-center text-xs text-muted-foreground">Brak danych o błędach.</div>
  }

  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_1.05fr] sm:items-center">
      <div className="relative h-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={86} paddingAngle={2} stroke="none" isAnimationActive={false}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value, name) => [`${formatNumber(Number(value))} (${Math.round((Number(value) / total) * 100)}%)`, String(name)]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-semibold leading-none">{formatNumber(total)}</span>
          <span className="mt-1 text-[8px] uppercase tracking-[0.08em] text-muted-foreground">błędów</span>
        </div>
      </div>
      <ul className="space-y-1.5">
        {data.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-2 rounded-md px-1.5 py-1">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="truncate text-[9px] text-muted-foreground">{item.name}</span>
            </span>
            <span className="shrink-0 font-mono text-[9px] font-medium">{Math.round((item.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StartFinalChart({ data, light = false }: { data: DemoMetrics['startFinal']; light?: boolean }) {
  const { theme } = useTheme()
  const tick = theme === 'dark' && !light ? '#94A3B8' : '#64748B'
  const grid = theme === 'dark' && !light ? '#24364D' : '#EEF2F7'
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: tick, fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: tick, fontSize: 10 }} axisLine={false} tickLine={false} unit="%" />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value, name) => [`${Number(value).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%`, name === 'start' ? 'Start' : 'Finał']}
        />
        <Legend wrapperStyle={{ fontSize: 9 }} formatter={(value) => (value === 'start' ? 'Sesja startowa' : 'Sesja finałowa')} />
        <Bar dataKey="start" fill="#94A3B8" radius={[3, 3, 0, 0]} barSize={18} isAnimationActive={false} />
        <Bar dataKey="final" fill="#14B8A6" radius={[3, 3, 0, 0]} barSize={18} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ActivityHeatmap({ data, schools }: { data: DemoMetrics['heatmap']; schools: School[] }) {
  const max = Math.max(1, ...data.map((item) => item.value))
  const rows = schools.filter((school) => data.some((item) => item.schoolId === school.id))
  if (!data.length) {
    return <div className="flex h-44 items-center justify-center text-xs text-muted-foreground">Brak danych do heatmapy.</div>
  }
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <div className="min-w-[520px]">
        <div className="grid grid-cols-[52px_repeat(14,1fr)] gap-1">
          <div />
          {Array.from({ length: 14 }, (_, index) => (
            <div key={index} className="text-center text-[8px] text-muted-foreground">
              {index + 1}
            </div>
          ))}
          {rows.map((school) => (
            <HeatmapRow key={school.id} school={school} data={data} max={max} />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-[8px] text-muted-foreground">Dzień pilotażu (1–14)</p>
          <div className="flex items-center gap-1 text-[8px] text-muted-foreground">
            mniej
            {[0.08, 0.22, 0.4, 0.65, 0.9].map((alpha) => (
              <span key={alpha} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: `rgba(20,184,166,${alpha})` }} />
            ))}
            więcej
          </div>
        </div>
      </div>
    </div>
  )
}

function HeatmapRow({ school, data, max }: { school: School; data: DemoMetrics['heatmap']; max: number }) {
  return (
    <>
      <div className="flex items-center text-[8px] font-medium text-muted-foreground">{school.id}</div>
      {Array.from({ length: 14 }, (_, index) => {
        const day = index + 1
        const value = data.find((item) => item.schoolId === school.id && item.day === day)?.value ?? 0
        const alpha = value ? 0.12 + (value / max) * 0.78 : 0
        return (
          <div
            key={day}
            title={`${school.id} · dzień ${day}: ${formatNumber(value)} prób`}
            className="flex aspect-square min-h-6 items-center justify-center rounded-[3px] border border-border/50 text-[7px] font-medium text-foreground/70"
            style={{ backgroundColor: value ? `rgba(20,184,166,${alpha})` : 'hsl(var(--muted))' }}
          />
        )
      })}
    </>
  )
}

export function metricText(value: number | null, kind: 'percent' | 'time' | 'number') {
  if (value === null) return 'Brak danych'
  if (kind === 'percent') return formatPercent(value)
  if (kind === 'time') return formatSeconds(value)
  return formatNumber(value)
}