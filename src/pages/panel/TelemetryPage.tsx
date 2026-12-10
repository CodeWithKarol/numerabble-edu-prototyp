import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Info,
  Radio,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Input,
  Select,
  Tabs,
  TabsList,
  TabsTrigger,
} from '../../components/ui'
import { useData } from '../../context/DataContext'
import { usePanelFilters } from '../../context/PanelFilterContext'
import { useToast } from '../../context/ToastContext'
import { createDemoTelemetry, errorCategoryLabels } from '../../data/demo'
import type { TelemetryEvent, TelemetryEventType } from '../../types'
import {
  downloadTextFile,
  formatDateTime,
  formatNumber,
  formatPercent,
  toCsv,
} from '../../lib/utils'

const eventTypeLabels: Record<TelemetryEventType, string> = {
  session_started: 'Sesja rozpoczęta',
  session_completed: 'Sesja zakończona',
  game_started: 'Gra rozpoczęta',
  game_completed: 'Gra zakończona',
  tile_placed: 'Kafelek położony',
  tile_removed: 'Kafelek cofnięty',
  move_submitted: 'Ruch zatwierdzony',
  equation_validated: 'Równanie zweryfikowane',
  equation_correct: 'Równanie poprawne',
  equation_incorrect: 'Równanie niepoprawne',
  operation_order_error: 'Błąd kolejności działań',
  division_remainder_error: 'Dzielenie z resztą',
  invalid_zero_operation: 'Operacja na zerze',
  reversed_equation_submitted: 'Równanie odwrócone',
  move_passed: 'Ruch oddany',
  tiles_exchanged: 'Kafelki wymienione',
}

const eventTypeTone = (type: TelemetryEventType) => {
  if (type === 'equation_correct' || type === 'reversed_equation_submitted' || type === 'session_completed') return 'success' as const
  if (type.includes('error') || type === 'equation_incorrect' || type === 'invalid_zero_operation') return 'danger' as const
  if (type === 'move_submitted' || type === 'equation_validated' || type === 'tile_placed' || type === 'tile_removed') return 'default' as const
  return 'neutral' as const
}

const PAGE_SIZE = 25

export function TelemetryPage() {
  const { sessions, classes, liveEvents, clearLiveData, dataSource, setDataSource } = useData()
  const { filters } = usePanelFilters()
  const { toast } = useToast()
  const [params] = useSearchParams()
  const [eventSource, setEventSource] = useState<'demo' | 'live' | 'all'>(() => {
    const source = params.get('source')
    if (source === 'live') return 'live'
    if (source === 'demo') return 'demo'
    return dataSource === 'live' ? 'live' : 'demo'
  })
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [resultFilter, setResultFilter] = useState('all')
  const [sessionFilter, setSessionFilter] = useState(filters.sessionId)
  const [sortKey, setSortKey] = useState<'timestamp' | 'className' | 'type' | 'correct'>('timestamp')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<TelemetryEvent | null>(null)
  const [clearOpen, setClearOpen] = useState(false)
  const sourceSyncRef = useRef(false)

  useEffect(() => {
    setSessionFilter(filters.sessionId)
  }, [filters.sessionId])

  useEffect(() => {
    const source = params.get('source')
    if (source === 'live' && dataSource !== 'live') setDataSource('live')
    if (source === 'demo' && dataSource !== 'demo') setDataSource('demo')
    // Read the deep-link source once; subsequent changes come from the tabs or the top bar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!sourceSyncRef.current) {
      sourceSyncRef.current = true
      return
    }
    if (eventSource !== 'all') setEventSource(dataSource === 'live' ? 'live' : 'demo')
  }, [dataSource, eventSource])

  useEffect(() => {
    setPage(1)
  }, [eventSource, search, typeFilter, resultFilter, sessionFilter, sortKey, sortDir, filters.classId])

  const demoEvents = useMemo(
    () => createDemoTelemetry(sessions.filter((session) => session.demo), classes),
    [sessions, classes],
  )

  const combined = useMemo(() => {
    if (eventSource === 'live') return liveEvents
    if (eventSource === 'demo') return demoEvents
    return [...liveEvents, ...demoEvents].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }, [demoEvents, eventSource, liveEvents])

  const sessionOptions = useMemo(() => {
    const ids = new Set(combined.map((event) => event.sessionId))
    return sessions.filter((session) => ids.has(session.id))
  }, [combined, sessions])

  const filtered = useMemo(() => {
    const reference = combined.length
      ? Math.max(...combined.map((event) => new Date(event.timestamp).getTime()))
      : Date.now()
    const needle = search.trim().toLowerCase()
    return combined
      .filter((event) => {
        if (filters.schoolId !== 'all' && event.schoolId !== filters.schoolId) return false
        if (filters.classId !== 'all' && event.classId !== filters.classId) return false
        if (sessionFilter !== 'all' && event.sessionId !== sessionFilter) return false
        if (typeFilter !== 'all' && event.type !== typeFilter) return false
        if (resultFilter === 'correct' && event.correct !== true) return false
        if (resultFilter === 'incorrect' && event.correct !== false) return false
        if (resultFilter === 'info' && event.correct !== undefined) return false
        if (filters.period !== 'all') {
          const days = filters.period === '7d' ? 7 : 14
          if (new Date(event.timestamp).getTime() < reference - days * 86400000) return false
        }
        if (!needle) return true
        return (
          (event.equation ?? '').toLowerCase().includes(needle) ||
          event.className.toLowerCase().includes(needle) ||
          event.sessionName.toLowerCase().includes(needle) ||
          event.stationId.toLowerCase().includes(needle) ||
          event.type.toLowerCase().includes(needle) ||
          eventTypeLabels[event.type].toLowerCase().includes(needle)
        )
      })
      .sort((a, b) => {
        let comparison = 0
        if (sortKey === 'timestamp') comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        else if (sortKey === 'className') comparison = a.className.localeCompare(b.className)
        else if (sortKey === 'type') comparison = a.type.localeCompare(b.type)
        else comparison = Number(a.correct ?? -1) - Number(b.correct ?? -1)
        return sortDir === 'asc' ? comparison : -comparison
      })
  }, [combined, filters.classId, filters.period, filters.schoolId, resultFilter, search, sessionFilter, sortDir, sortKey, typeFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const attempts = filtered.filter((event) => event.type === 'move_submitted')
  const correctMoves = attempts.filter((event) => event.correct)
  const durations = correctMoves.map((event) => event.moveDurationMs).filter((value): value is number => typeof value === 'number')
  const avgDuration = durations.length ? durations.reduce((sum, value) => sum + value, 0) / durations.length / 1000 : null
  const accuracy = attempts.length ? (correctMoves.length / attempts.length) * 100 : null
  const errorCount = filtered.filter((event) => event.type === 'equation_incorrect').length

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['Czas', 'Szkoła', 'Klasa', 'Sesja', 'Stanowisko', 'Zdarzenie', 'Równanie', 'Poprawność', 'Kategoria błędu', 'Czas ruchu (ms)', 'Operatory', 'Tryb', 'Cofnięte kafelki', 'Źródło'],
      ...filtered.map((event) => [
        event.timestamp,
        event.schoolId,
        event.className,
        event.sessionName,
        event.stationId,
        eventTypeLabels[event.type],
        event.equation ?? '',
        event.correct === undefined ? '' : event.correct ? 'poprawne' : 'niepoprawne',
        event.errorCategory ? errorCategoryLabels[event.errorCategory] : '',
        event.moveDurationMs ?? '',
        event.operators?.join(' ') ?? '',
        event.mode ?? '',
        event.undoneTiles ?? '',
        event.source === 'live' ? 'bieżąca rozgrywka' : 'dane demonstracyjne',
      ]),
    ]
    downloadTextFile(`numerabble-telemetria-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows), 'text/csv;charset=utf-8')
    toast({ title: 'Wyeksportowano CSV', description: `${filtered.length} zdarzeń w wybranym zakresie.`, variant: 'success' })
  }

  const sourceEventsCount = eventSource === 'live' ? liveEvents.length : eventSource === 'demo' ? demoEvents.length : liveEvents.length + demoEvents.length

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Telemetria</p>
            {eventSource === 'live' ? <Badge variant="teal"><Radio className="h-2.5 w-2.5" /> na żywo</Badge> : <Badge variant="gold">dane demo</Badge>}
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Zdarzenia z rozgrywek</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Filtruj, sortuj i sprawdzaj strukturę zdarzeń. Ruchy wykonane na planszy pojawiają się tutaj automatycznie.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="md" onClick={exportCsv} disabled={!filtered.length}>
            <Download className="h-3.5 w-3.5" />
            Eksport CSV
          </Button>
          {eventSource === 'live' ? (
            <Button variant="outline" size="md" onClick={() => setClearOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              Wyczyść zdarzenia
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={eventSource}
          onValueChange={(value) => {
            const next = value as 'demo' | 'live' | 'all'
            setEventSource(next)
            if (next !== 'all') setDataSource(next)
          }}
        >
          <TabsList>
            <TabsTrigger value="demo">Dane pilotażu</TabsTrigger>
            <TabsTrigger value="live">Bieżąca rozgrywka</TabsTrigger>
            <TabsTrigger value="all">Wszystkie</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2 text-[9px] text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Activity className="h-3 w-3 text-primary" /> {formatNumber(sourceEventsCount)} zdarzeń w źródle</span>
          {eventSource === 'live' ? <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" /> : null}
        </div>
      </div>

      <div className={`mt-2 flex items-start gap-2 rounded-lg border p-2.5 text-[9px] leading-4 ${eventSource === 'live' ? 'border-teal-200 bg-teal-50/50 text-muted-foreground dark:border-teal-900 dark:bg-teal-900/15' : 'border-gold/30 bg-gold-50/50 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10'}`}>
        <ShieldCheck className={`mt-0.5 h-3 w-3 shrink-0 ${eventSource === 'live' ? 'text-teal-600' : 'text-gold-600'}`} />
        {eventSource === 'live'
          ? 'Zdarzenia z demonstratora zapisane lokalnie w tej przeglądarce. Nie są wysyłane do zewnętrznego LRS. Integracja xAPI nie została wdrożona.'
          : eventSource === 'demo'
            ? 'Wygenerowane zdarzenia demonstracyjne na podstawie fikcyjnych sesji. Nie pochodzą z rzeczywistej rozgrywki uczniów.'
            : 'Widok łączy zdarzenia demonstracyjne z fikcyjnego pilotażu i zdarzenia bieżącej rozgrywki. Kolumna „Źródło” rozdziela oba zbiory.'}
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Widoczne zdarzenia', value: formatNumber(filtered.length), detail: `z ${formatNumber(sourceEventsCount)} w źródle` },
          { label: 'Zatwierdzone ruchy', value: formatNumber(attempts.length), detail: `${formatNumber(correctMoves.length)} poprawnych` },
          { label: 'Poprawność ruchów', value: accuracy === null ? 'Brak danych' : formatPercent(accuracy), detail: `${formatNumber(errorCount)} błędów` },
          { label: 'Średni czas ruchu', value: avgDuration === null ? 'Brak danych' : `${Math.round(avgDuration)} s`, detail: 'tylko poprawne ruchy' },
        ].map((item) => (
          <Card key={item.label} className="p-3.5">
            <p className="text-[8px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{item.label}</p>
            <p className="mt-1.5 font-display text-lg font-semibold leading-none">{item.value}</p>
            <p className="mt-1 text-[8px] text-muted-foreground">{item.detail}</p>
          </Card>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-border bg-card p-3 shadow-soft">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Szukaj równania, klasy, stanowiska, zdarzenia…" className="h-8 pl-9 text-[10px]" aria-label="Szukaj w telemetrii" />
          </div>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Sesja</span>
            <Select value={sessionFilter} onChange={(event) => setSessionFilter(event.target.value)} className="h-8 max-w-[220px] text-[10px]" aria-label="Filtr sesji telemetrii">
              <option value="all">Wszystkie sesje</option>
              {sessionOptions.map((session) => <option key={session.id} value={session.id}>{session.name}</option>)}
            </Select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Typ</span>
            <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-8 max-w-[190px] text-[10px]" aria-label="Filtr typu zdarzenia">
              <option value="all">Wszystkie typy</option>
              {(Object.keys(eventTypeLabels) as TelemetryEventType[]).map((type) => <option key={type} value={type}>{eventTypeLabels[type]}</option>)}
            </Select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Wynik</span>
            <Select value={resultFilter} onChange={(event) => setResultFilter(event.target.value)} className="h-8 text-[10px]" aria-label="Filtr wyniku">
              <option value="all">Wszystkie</option>
              <option value="correct">Poprawne</option>
              <option value="incorrect">Niepoprawne</option>
              <option value="info">Informacyjne</option>
            </Select>
          </label>
          <span className="ml-auto flex items-center gap-1 text-[9px] text-muted-foreground">
            <Filter className="h-3 w-3" />
            {filtered.length} wyników
          </span>
        </div>
      </div>

      {filtered.length ? (
        <Card className="mt-3 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b border-border bg-muted/40 text-[8px] uppercase tracking-[0.06em] text-muted-foreground">
                <tr>
                  <SortableHeader label="Czas" active={sortKey === 'timestamp'} dir={sortDir} onClick={() => toggleSort('timestamp')} />
                  <SortableHeader label="Klasa" active={sortKey === 'className'} dir={sortDir} onClick={() => toggleSort('className')} />
                  <th className="px-3 py-2.5 font-semibold">Sesja</th>
                  <SortableHeader label="Zdarzenie" active={sortKey === 'type'} dir={sortDir} onClick={() => toggleSort('type')} />
                  <th className="px-3 py-2.5 font-semibold">Równanie</th>
                  <SortableHeader label="Wynik" active={sortKey === 'correct'} dir={sortDir} onClick={() => toggleSort('correct')} />
                  <th className="px-3 py-2.5 text-right font-semibold">Czas ruchu</th>
                  <th className="px-3 py-2.5 font-semibold">Źródło</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pageItems.map((event) => (
                  <tr
                    key={event.id}
                    onClick={() => setSelected(event)}
                    className="cursor-pointer text-[9px] transition hover:bg-muted/30"
                    tabIndex={0}
                    onKeyDown={(keyboardEvent) => {
                      if (keyboardEvent.key === 'Enter') setSelected(event)
                    }}
                  >
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[8px] text-muted-foreground">{formatDateTime(event.timestamp)}</td>
                    <td className="px-3 py-2.5 font-medium">{event.className}</td>
                    <td className="max-w-[190px] px-3 py-2.5">
                      <p className="truncate text-muted-foreground">{event.sessionName}</p>
                      <p className="mt-0.5 font-mono text-[7px] text-muted-foreground/60">{event.stationId}</p>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={eventTypeTone(event.type)} className="text-[7px]">{eventTypeLabels[event.type]}</Badge>
                    </td>
                    <td className="max-w-[190px] px-3 py-2.5">
                      <span className="block truncate font-mono text-[9px] text-foreground/80">{event.equation ?? '—'}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      {event.correct === true ? (
                        <span className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400"><CheckCircle2 className="h-2.5 w-2.5" /> OK</span>
                      ) : event.correct === false ? (
                        <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400" title={event.errorCategory ? errorCategoryLabels[event.errorCategory] : undefined}>
                          <XCircle className="h-2.5 w-2.5" />
                          {event.errorCategory ? errorCategoryLabels[event.errorCategory] : 'błąd'}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[8px] text-muted-foreground">
                      {event.moveDurationMs ? `${(event.moveDurationMs / 1000).toFixed(1)} s` : '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant={event.source === 'live' ? 'teal' : 'neutral'} className="text-[7px]">
                        {event.source === 'live' ? 'bieżąca' : 'demo'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2.5">
            <p className="text-[8px] text-muted-foreground">
              {filtered.length ? `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)} z ${formatNumber(filtered.length)}` : '0 wyników'}
              {eventSource === 'demo' ? ' · wygenerowana próbka zdarzeń' : ' · zdarzenia lokalne'}
            </p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon-sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} aria-label="Poprzednia strona">
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <span className="px-2 text-[9px] text-muted-foreground">{page} / {pageCount}</span>
              <Button variant="outline" size="icon-sm" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount} aria-label="Następna strona">
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <EmptyState
          className="mt-3"
          icon={eventSource === 'live' ? Radio : CalendarClock}
          title={eventSource === 'live' ? 'Brak zdarzeń w bieżącej rozgrywce' : 'Brak zdarzeń dla wybranych filtrów'}
          description={
            eventSource === 'live'
              ? 'Wykonaj ruch na planszy. Zdarzenie pojawi się tutaj automatycznie, a dashboard przeliczy wskaźniki.'
              : 'Zmień filtr klasy, sesji lub typu zdarzenia. Możesz też wyłączyć filtr okresu w panelu.'
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {eventSource === 'live' ? (
                <Link to="/gra" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-white">
                  Otwórz planszę <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}
              <Button
                variant="outline"
                onClick={() => {
                  if (eventSource === 'live') setDataSource('demo')
                  else { setSearch(''); setTypeFilter('all'); setResultFilter('all'); setSessionFilter('all') }
                }}
              >
                {eventSource === 'live' ? 'Włącz dane pilotażu' : 'Wyczyść filtry'}
              </Button>
            </div>
          }
        />
      )}

      <div className="mt-3 grid gap-2.5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold">
            <Info className="h-3.5 w-3.5 text-primary" />
            Struktura zdarzenia telemetrycznego
          </p>
          <p className="mt-1 text-[9px] leading-4 text-muted-foreground">
            Kliknij wiersz, aby zobaczyć pełny zapis. Każde zdarzenie ma identyfikator, czas, szkołę, klasę,
            sesję, stanowisko, typ i — gdy dotyczy ruchu — równanie, poprawność, kategorię błędu, czas
            konstrukcji, operatory, tryb i liczbę cofniętych kafelków.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['session_started', 'move_submitted', 'equation_correct', 'operation_order_error', 'reversed_equation_submitted'].map((type) => (
              <code key={type} className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[8px] text-muted-foreground">{type}</code>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-[10px] font-semibold">Gotowość do rozbudowy</p>
          <p className="mt-1 text-[9px] leading-4 text-muted-foreground">
            Warstwa telemetryczna jest wydzielona i może zostać podłączona do adaptera xAPI oraz zewnętrznego
            Learning Record Store. W tej wersji zapis odbywa się wyłącznie lokalnie w przeglądarce.
          </p>
          <Link to="/panel/raporty" className="mt-2 inline-flex items-center gap-1 text-[9px] font-semibold text-primary hover:underline">
            Przejdź do raportów <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>
      </div>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Szczegóły zdarzenia"
        description={selected ? `${eventTypeLabels[selected.type]} · ${formatDateTime(selected.timestamp)}` : undefined}
        size="md"
        footer={<Button onClick={() => setSelected(null)}>Zamknij</Button>}
      >
        {selected ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant={eventTypeTone(selected.type)}>{eventTypeLabels[selected.type]}</Badge>
              <Badge variant={selected.source === 'live' ? 'teal' : 'neutral'}>{selected.source === 'live' ? 'bieżąca rozgrywka' : 'dane demo'}</Badge>
              {selected.correct === true ? <Badge variant="success">poprawne</Badge> : selected.correct === false ? <Badge variant="danger">niepoprawne</Badge> : null}
            </div>
            <dl className="grid gap-1.5 sm:grid-cols-2">
              {[
                ['ID zdarzenia', selected.id],
                ['Czas', formatDateTime(selected.timestamp)],
                ['Szkoła', selected.schoolId],
                ['Klasa', selected.className],
                ['Sesja', selected.sessionName],
                ['Stanowisko', selected.stationId],
                ['Równanie', selected.equation ?? '—'],
                ['Kategoria błędu', selected.errorCategory ? errorCategoryLabels[selected.errorCategory] : '—'],
                ['Czas ruchu', selected.moveDurationMs ? `${(selected.moveDurationMs / 1000).toFixed(1)} s` : '—'],
                ['Operatory', selected.operators?.join(' ') || '—'],
                ['Tryb', selected.mode ?? '—'],
                ['Cofnięte kafelki', selected.undoneTiles ?? '—'],
                ['Kolejność działań', selected.usesOrderOfOperations ? 'tak' : 'nie'],
                ['Zapis odwrócony', selected.reversed ? 'tak' : 'nie'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-border bg-muted/30 p-2.5">
                  <dt className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 break-words font-mono text-[9px]">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="rounded border border-gold/30 bg-gold-50/50 p-2 text-[8px] leading-4 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10">
              Zdarzenie demonstracyjne / lokalne. Nie stanowi zapisu w zewnętrznym LRS ani danych rzeczywistego ucznia.
            </p>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Wyczyścić zdarzenia bieżącej rozgrywki?"
        description="Usunięte zostaną wyłącznie zdarzenia zapisane lokalnie przez demonstrator. Dane pilotażu i sesje demonstracyjne pozostaną."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearOpen(false)}>Anuluj</Button>
            <Button
              variant="danger"
              onClick={() => {
                clearLiveData()
                setClearOpen(false)
                toast({ title: 'Zdarzenia wyczyszczone', description: 'Lokalna telemetria bieżącej rozgrywki jest pusta.', variant: 'success' })
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Wyczyść zdarzenia
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-[10px] leading-4 text-muted-foreground">
          <Trash2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
          Tej operacji nie można cofnąć. Statystyki „bieżącej rozgrywki” w panelu będą puste do następnego ruchu.
        </div>
      </Dialog>
    </div>
  )
}

function SortableHeader({
  label,
  active,
  dir,
  onClick,
}: {
  label: string
  active: boolean
  dir: 'asc' | 'desc'
  onClick: () => void
}) {
  return (
    <th className="px-3 py-2.5 font-semibold">
      <button type="button" onClick={onClick} className={`inline-flex items-center gap-1 uppercase tracking-[0.06em] transition hover:text-foreground ${active ? 'text-foreground' : ''}`}>
        {label}
        {active ? dir === 'asc' ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" /> : null}
      </button>
    </th>
  )
}