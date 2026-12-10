import {
  Check,
  ChevronDown,
  Clock3,
  Flag,
  History,
  Infinity as InfinityIcon,
  RotateCcw,
  Shuffle,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useGame, MODE_CONFIG } from '../../context/GameContext'
import type { GameMode } from '../../types'
import { formatTime, cn, pluralPl } from '../../lib/utils'
import { GameFeedback } from './GameFeedback'
import { TileRack } from './TileRack'

const modes = Object.keys(MODE_CONFIG) as GameMode[]

export function GamePanel({ variant = 'home' }: { variant?: 'home' | 'full' }) {
  const {
    mode,
    setMode,
    noTimeLimit,
    toggleNoTimeLimit,
    playerScore,
    opponentScore,
    opponentName,
    gameElapsed,
    moveSecondsLeft,
    timeLimitSeconds,
    history,
    moveNumber,
    exchangesLeft,
    newCellIds,
    sessionLabel,
    stationLabel,
    submitMove,
    undo,
    exchangeTiles,
    pass,
    newGame,
    rack,
  } = useGame()

  const used = rack.filter((tile) => tile.used).length

  return (
    <div className="rounded-xl border border-white/10 bg-[#0B1829]/95 p-4 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.8)]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">Aktualny tryb</span>
          <span className="rounded-full border border-teal-400/25 bg-teal-400/10 px-2 py-0.5 text-[9px] font-semibold text-teal-300">
            {moveNumber > 0 ? 'w toku' : 'gotowy'}
          </span>
        </div>
        <span className="inline-flex max-w-[45%] items-center gap-1 truncate text-[9px] text-white/30">
          <Clock3 className="h-2.5 w-2.5 shrink-0" />
          <span className="truncate">{stationLabel.split('·')[0]?.trim()}</span>
        </span>
      </div>

      <div className="relative mt-2">
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value as GameMode)}
          aria-label="Wybierz tryb gry"
          className="h-9 w-full appearance-none rounded-lg border border-white/10 bg-white/[0.045] pl-3 pr-9 text-[12px] font-semibold text-white outline-none transition hover:bg-white/[0.07] focus-visible:border-cyan/50 focus-visible:ring-2 focus-visible:ring-cyan/25"
        >
          {modes.map((item) => (
            <option key={item} value={item} className="bg-[#0B1829] text-white">
              {item}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
      </div>
      <p className="mt-1.5 truncate text-[9px] text-white/30">{sessionLabel}</p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <ScoreTile
          label="Wynik gracza"
          value={playerScore}
          accent="teal"
          icon={<UserRound className="h-3.5 w-3.5" />}
          sub="Ty · stanowisko demo"
        />
        <ScoreTile
          label={opponentName ? 'Wynik przeciwnika' : 'Tryb indywidualny'}
          value={opponentName ? opponentScore : null}
          accent="gold"
          icon={<Sparkles className="h-3.5 w-3.5" />}
          sub={opponentName ?? 'Bez przeciwnika'}
        />
      </div>

      <div className="mt-2 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/35">
              {noTimeLimit ? 'Czas rozgrywki' : 'Czas na ruch'}
            </p>
            <p className="mt-0.5 font-mono text-2xl font-semibold leading-none tracking-tight text-white">
              {formatTime(noTimeLimit ? gameElapsed : moveSecondsLeft)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold',
                noTimeLimit
                  ? 'border-white/10 bg-white/[0.04] text-white/45'
                  : 'border-gold/30 bg-gold/10 text-gold',
              )}
            >
              {noTimeLimit ? <InfinityIcon className="h-2.5 w-2.5" /> : <Clock3 className="h-2.5 w-2.5" />}
              {noTimeLimit ? 'Bez limitu' : 'Turniej 3 min'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={noTimeLimit}
              onClick={toggleNoTimeLimit}
              className="inline-flex items-center gap-1.5 text-[9px] font-medium text-white/35 transition hover:text-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              <span
                className={cn(
                  'relative h-3.5 w-6 rounded-full transition',
                  noTimeLimit ? 'bg-teal-500/70' : 'bg-white/15',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all',
                    noTimeLimit ? 'left-3' : 'left-0.5',
                  )}
                />
              </span>
              tryb bez limitu
            </button>
          </div>
        </div>
        {!noTimeLimit ? (
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gold transition-all duration-1000"
              style={{ width: `${Math.max(0, (moveSecondsLeft / timeLimitSeconds) * 100)}%` }}
            />
          </div>
        ) : null}
      </div>

      <div className="mt-2">
        <TileRack compact={variant === 'home'} />
      </div>

      <div className="mt-2">
        <GameFeedback compact={variant === 'home'} />
      </div>

      <div className="mt-2 space-y-1.5">
        <button
          type="button"
          onClick={submitMove}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan text-[13px] font-bold text-navy shadow-[0_8px_24px_-8px_rgba(56,189,248,0.5)] transition hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1829] active:translate-y-px"
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
          Zatwierdź ruch
          {newCellIds.length ? (
            <span className="rounded-full bg-navy/15 px-1.5 py-0.5 text-[9px] font-bold">
              {newCellIds.length} {newCellIds.length === 1 ? 'nowy' : 'nowych'}
            </span>
          ) : null}
        </button>

        <div className="grid grid-cols-3 gap-1.5">
          <PanelButton onClick={undo} icon={<RotateCcw className="h-3.5 w-3.5" />} label="Cofnij" />
          <PanelButton
            onClick={exchangeTiles}
            icon={<Shuffle className="h-3.5 w-3.5" />}
            label="Wymień"
            badge={exchangesLeft}
            disabled={exchangesLeft === 0}
          />
          <PanelButton onClick={pass} icon={<Flag className="h-3.5 w-3.5" />} label="Pas" />
        </div>

        <button
          type="button"
          onClick={newGame}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md text-[10px] font-semibold text-white/35 transition hover:bg-white/[0.04] hover:text-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
        >
          <RotateCcw className="h-3 w-3" />
          Nowa gra
          <span className="text-white/20">· reset planszy i stojaka</span>
        </button>
      </div>

      {variant === 'full' ? (
        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
              <History className="h-3 w-3" />
              Ostatnie ruchy
            </p>
            <span className="text-[9px] text-white/25">{history.length} łącznie</span>
          </div>
          {history.length ? (
            <ul className="mt-2 space-y-1.5">
              {history.slice(0, 4).map((move) => (
                <li key={move.id} className="flex items-center justify-between gap-2 rounded border border-white/[0.06] bg-white/[0.02] px-2 py-1.5">
                  <span className="font-mono text-[10px] text-white/65">{move.equation}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold',
                      move.correct ? 'bg-teal-400/10 text-teal-300' : 'bg-red-400/10 text-red-300',
                    )}
                  >
                    {move.correct ? `+${move.points}` : 'błąd'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[10px] text-white/30">
              Ruchy pojawią się tutaj po zatwierdzeniu pierwszego równania.
            </p>
          )}
        </div>
      ) : null}

      <div className="mt-3 flex items-start justify-between gap-2 border-t border-white/10 pt-3">
        <p className="text-[9px] leading-4 text-white/25">
          Demonstrator uproszczonego silnika. Nie jest to pełna implementacja oryginalnej gry.
        </p>
        <Link
          to="/jak-grac#demonstrator"
          className="shrink-0 text-[9px] font-semibold text-cyan/60 transition hover:text-cyan"
        >
          Ograniczenia
        </Link>
      </div>

      <div className="mt-2 flex items-center justify-between text-[8px] uppercase tracking-[0.12em] text-white/20">
        <span>{stationLabel}</span>
        <span>{used} {pluralPl(used, 'kafelek', 'kafelki', 'kafelków')} na planszy</span>
      </div>
    </div>
  )
}

function ScoreTile({
  label,
  value,
  sub,
  accent,
  icon,
}: {
  label: string
  value: number | null
  sub: string
  accent: 'teal' | 'gold'
  icon: ReactNode
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.025] px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[8px] font-semibold uppercase tracking-[0.1em] text-white/30">{label}</span>
        <span className={accent === 'teal' ? 'text-teal-300/70' : 'text-gold/70'}>{icon}</span>
      </div>
      <p
        className={cn(
          'mt-1 font-display text-xl font-bold leading-none',
          accent === 'teal' ? 'text-white' : 'text-white/75',
        )}
      >
        {value === null ? '—' : value}
        {value !== null ? <span className="ml-0.5 text-[9px] font-medium text-white/25">pkt</span> : null}
      </p>
      <p className="mt-1 truncate text-[8px] text-white/30">{sub}</p>
    </div>
  )
}

function PanelButton({
  icon,
  label,
  onClick,
  badge,
  disabled,
}: {
  icon: ReactNode
  label: string
  onClick: () => void
  badge?: number
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="relative inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/[0.035] px-2 text-[10px] font-semibold text-white/65 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan disabled:pointer-events-none disabled:opacity-30"
    >
      {icon}
      {label}
      {badge !== undefined ? (
        <span className="rounded-full bg-white/10 px-1 text-[8px] font-bold text-white/50">{badge}</span>
      ) : null}
    </button>
  )
}