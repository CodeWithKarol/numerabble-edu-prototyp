import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  MousePointerClick,
  Radio,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { GameBoard } from '../components/game/GameBoard'
import { GamePanel } from '../components/game/GamePanel'
import { Badge, buttonVariants } from '../components/ui'
import { useData } from '../context/DataContext'
import { useGame } from '../context/GameContext'
import { formatDateTime, pluralPl } from '../lib/utils'

export function GamePage() {
  const { liveEvents, joinContext } = useData()
  const { mode, sessionLabel } = useGame()
  const recent = liveEvents.slice(0, 5)

  return (
    <div className="min-h-screen bg-navy text-white">
      <div className="border-b border-white/[0.06] bg-white/[0.015]">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-white/35">
            <Link to="/" className="transition hover:text-white">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/65">Rozgrywka</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="dark">
              <Radio className="h-2.5 w-2.5 text-teal-400" />
              Demonstrator online
            </Badge>
            <Badge variant="dark">{mode}</Badge>
            <Link
              to="/jak-grac"
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/50 transition hover:text-cyan"
            >
              <BookOpen className="h-3 w-3" />
              Zasady gry
            </Link>
          </div>
        </div>
      </div>

      <div className="container-page py-7 sm:py-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan/70">
              Pełny widok rozgrywki
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Buduj równania. Obserwuj, jak powstaje telemetria.
            </h1>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-white/40 sm:text-[13px]">
              {sessionLabel}
              {joinContext ? ` · kod ${joinContext.classCode}` : ' · wolny trening demonstracyjny'}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2 text-[10px] text-white/40">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-teal-400/70" />
              Bez kont uczniów
            </span>
            <span className="h-3 w-px bg-white/10" />
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3 w-3 text-cyan/70" />
              {liveEvents.length} {pluralPl(liveEvents.length, 'zdarzenie', 'zdarzenia', 'zdarzeń')} lokalnie
            </span>
          </div>
        </div>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            <GameBoard />
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {[
                {
                  icon: MousePointerClick,
                  title: 'Wybierz i połóż',
                  text: 'Kliknij kafelek ze stojaka, a następnie puste pole na planszy.',
                },
                {
                  icon: CheckCircle2,
                  title: 'Zatwierdź równanie',
                  text: 'System sprawdzi składnię, kolejność działań i dzielenie bez reszty.',
                },
                {
                  icon: Activity,
                  title: 'Zapisz zdarzenie',
                  text: 'Ruch trafia do lokalnej telemetrii i jest widoczny w panelu.',
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3.5">
                    <Icon className="h-3.5 w-3.5 text-cyan/70" />
                    <p className="mt-2 text-[11px] font-semibold text-white/75">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-white/30">{item.text}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="space-y-3 lg:sticky lg:top-[84px]">
            <GamePanel variant="full" />
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                  <Radio className="h-3 w-3 text-teal-400/70" />
                  Ostatnie zdarzenia
                </p>
                <Link to="/panel/telemetria?source=live" className="text-[9px] font-semibold text-cyan/60 hover:text-cyan">
                  Telemetria
                </Link>
              </div>
              {recent.length ? (
                <ul className="mt-2.5 space-y-1.5">
                  {recent.map((event) => (
                    <li key={event.id} className="flex items-center justify-between gap-2 rounded border border-white/[0.05] px-2 py-1.5">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[9px] text-white/60">
                          {event.equation ?? event.type.replaceAll('_', ' ')}
                        </p>
                        <p className="mt-0.5 text-[8px] text-white/25">{formatDateTime(event.timestamp)}</p>
                      </div>
                      <span
                        className={
                          event.correct === false
                            ? 'shrink-0 rounded bg-red-400/10 px-1.5 py-0.5 text-[7px] font-bold uppercase text-red-300'
                            : event.correct
                              ? 'shrink-0 rounded bg-teal-400/10 px-1.5 py-0.5 text-[7px] font-bold uppercase text-teal-300'
                              : 'shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[7px] font-bold uppercase text-white/35'
                        }
                      >
                        {event.correct === true ? 'ok' : event.correct === false ? 'błąd' : 'info'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[10px] leading-4 text-white/30">
                  Wykonaj pierwszy ruch, aby zobaczyć zdarzenia telemetryczne.
                </p>
              )}
              <p className="mt-2.5 border-t border-white/[0.06] pt-2 text-[8px] leading-3.5 text-white/20">
                Zdarzenia zapisywane lokalnie w przeglądarce. Widok demonstracyjny, bez wysyłki do LRS.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/[0.08] text-gold">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-white/75">To demonstrator, nie pełny silnik NUMERABBLE</p>
              <p className="mt-0.5 max-w-2xl text-[10px] leading-4 text-white/35">
                Uproszczony walidator obsługuje podstawowe równania, kolejność działań, dzielenie bez reszty
                i Wielki Joker. Nie implementuje pełnej dystrybucji kafelków ani oficjalnych zasad turniejowych.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/jak-grac#demonstrator" className={buttonVariants({ variant: 'outline-light', size: 'sm' })}>
              <Info className="h-3.5 w-3.5" />
              Ograniczenia
            </Link>
            <Link to="/panel" className={buttonVariants({ variant: 'default', size: 'sm' })}>
              Panel nauczyciela
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}