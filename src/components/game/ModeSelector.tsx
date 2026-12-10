import { BrainCircuit, GraduationCap, MonitorPlay, Users, UserRound } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import type { GameMode } from '../../types'
import { cn } from '../../lib/utils'

const modes: {
  id: GameMode
  icon: typeof UserRound
  description: string
  meta: string
}[] = [
  {
    id: 'Trening indywidualny',
    icon: UserRound,
    description: 'Skup się na własnym tempie i konstruowaniu równań bez presji czasu.',
    meta: '1 stanowisko',
  },
  {
    id: 'Gra z komputerem',
    icon: MonitorPlay,
    description: 'Rozgrywka z uproszczonym przeciwnikiem demonstracyjnym.',
    meta: 'Przeciwnik demo',
  },
  {
    id: 'Gra w parze',
    icon: Users,
    description: 'Widok stanowiska dla dwóch graczy w sali lekcyjnej.',
    meta: '2 stanowiska',
  },
  {
    id: 'Sesja szkolna',
    icon: GraduationCap,
    description: 'Rozgrywka powiązana z klasą, sesją i telemetrią nauczyciela.',
    meta: 'Wymaga kodu sesji',
  },
]

export function ModeSelector() {
  const { mode, setMode } = useGame()
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan/70">Tryby rozgrywki</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-white">Wybierz tryb</h2>
        </div>
        <p className="max-w-md text-[11px] leading-5 text-white/35">
          Zmiana trybu rozpoczyna nową planszę. W pilocie najczęściej używane są tryb indywidualny oraz sesja
          szkolna z kodem klasy.
        </p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {modes.map((item) => {
          const Icon = item.icon
          const active = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={cn(
                'group relative flex flex-col rounded-xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan',
                active
                  ? 'border-cyan/40 bg-cyan/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                  : 'border-white/[0.08] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]',
              )}
            >
              <div className="flex items-start justify-between">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg border',
                    active
                      ? 'border-cyan/30 bg-cyan/10 text-cyan'
                      : 'border-white/10 bg-white/[0.04] text-white/45',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {active ? (
                  <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-cyan">
                    <span className="h-1 w-1 rounded-full bg-cyan" />
                    aktywny
                  </span>
                ) : (
                  <span className="text-[9px] text-white/25 transition group-hover:text-white/40">{item.meta}</span>
                )}
              </div>
              <h3 className="mt-3 text-[12px] font-semibold text-white/85">{item.id}</h3>
              <p className="mt-1 text-[10px] leading-4 text-white/35">{item.description}</p>
              <span className="mt-3 flex items-center gap-1 text-[9px] text-white/25">
                <BrainCircuit className="h-2.5 w-2.5" />
                {item.meta}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}