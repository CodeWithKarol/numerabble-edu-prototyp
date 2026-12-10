import { AlertCircle, CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { cn } from '../../lib/utils'

const statusStyles = {
  neutral: {
    wrapper: 'border-white/10 bg-white/[0.025]',
    icon: 'border-white/10 bg-white/[0.05] text-white/50',
    title: 'text-white/80',
    text: 'text-white/45',
    Icon: Info,
  },
  correct: {
    wrapper: 'border-teal-400/25 bg-teal-400/[0.07]',
    icon: 'border-teal-400/30 bg-teal-400/10 text-teal-300',
    title: 'text-teal-200',
    text: 'text-teal-100/60',
    Icon: CheckCircle2,
  },
  incorrect: {
    wrapper: 'border-red-400/25 bg-red-400/[0.06]',
    icon: 'border-red-400/30 bg-red-400/10 text-red-300',
    title: 'text-red-200',
    text: 'text-red-100/60',
    Icon: XCircle,
  },
  info: {
    wrapper: 'border-cyan-400/20 bg-cyan-400/[0.055]',
    icon: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
    title: 'text-cyan-100',
    text: 'text-cyan-100/55',
    Icon: AlertCircle,
  },
} as const

export function GameFeedback({ compact = false }: { compact?: boolean }) {
  const { feedback } = useGame()
  const style = statusStyles[feedback.status]
  const Icon = style.Icon
  const hasDetails = Boolean(feedback.equations?.length || feedback.points || feedback.jokerValue)

  return (
    <div className={cn('rounded-lg border p-3', style.wrapper, compact && 'p-2.5')} aria-live="polite">
      <div className="flex items-start gap-2.5">
        <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border', style.icon)}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={cn('text-[11px] font-semibold leading-4', style.title)}>{feedback.title}</p>
            {feedback.points ? (
              <span className="shrink-0 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-bold text-gold">
                +{feedback.points} pkt
              </span>
            ) : null}
          </div>
          <p className={cn('mt-1 text-[10px] leading-4', style.text)}>{feedback.message}</p>
          {hasDetails ? (
            <div className="mt-2 space-y-1.5">
              {feedback.equations?.map((equation) => (
                <div
                  key={equation}
                  className="rounded border border-white/10 bg-navy/40 px-2 py-1 font-mono text-[11px] tracking-[0.08em] text-white/75"
                >
                  {equation}
                </div>
              ))}
              {feedback.jokerValue ? (
                <p className="flex items-center gap-1 text-[9px] text-gold/70">
                  <Sparkles className="h-2.5 w-2.5" />
                  Wielki Joker zinterpretowany jako {feedback.jokerValue} w tym ruchu.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}