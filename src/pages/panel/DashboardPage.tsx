import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  Database,
  Filter,
  Info,
  Lightbulb,
  Plus,
  RefreshCcw,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  computeDemoMetrics,
  errorCategoryColors,
  errorCategoryLabels,
  filterSessions,
} from '../../data/demo'
import { computeLiveMetrics } from '../../data/live'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { usePanelFilters } from '../../context/PanelFilterContext'
import {
  ActivityHeatmap,
  ClassActivityChart,
  ErrorDonutChart,
  OrderTrendChart,
  StartFinalChart,
  TimeTrendChart,
} from '../../components/panel/charts'
import { KpiWidget } from '../../components/panel/KpiWidget'
import { Badge, Button, Card, EmptyState, Select, buttonVariants } from '../../components/ui'
import { formatDate, formatNumber, formatPercent, formatSeconds, pluralPl } from '../../lib/utils'

export function DashboardPage() {
  const { teacher } = useAuth()
  const { sessions, classes, schools, liveEvents, dataSource, setDataSource, getSchool, getClass } = useData()
  const { filters, setFilter, resetFilters } = usePanelFilters()
  const school = getSchool(teacher.schoolId)

  const demoSourceSessions = useMemo(() => sessions.filter((session) => session.demo), [sessions])
  const demoMetrics = useMemo(
    () => computeDemoMetrics(demoSourceSessions, classes, schools, filters),
    [demoSourceSessions, classes, schools, filters],
  )
  const liveFiltered = useMemo(
    () =>
      liveEvents.filter((event) => {
        if (filters.schoolId !== 'all' && event.schoolId !== filters.schoolId) return false
        if (filters.classId !== 'all' && event.classId !== filters.classId) return false
        if (filters.sessionId !== 'all' && event.sessionId !== filters.sessionId) return false
        return true
      }),
    [liveEvents, filters],
  )
  const liveMetrics = useMemo(() => computeLiveMetrics(liveFiltered), [liveFiltered])
  const metrics = dataSource === 'demo' ? demoMetrics : liveMetrics
  const hasData = metrics.attempts > 0
  const isLiveEmpty = dataSource === 'live' && liveFiltered.length === 0

  const relevantSessions = useMemo(() => {
    if (dataSource === 'demo') {
      return filterSessions(demoSourceSessions, classes, filters)
    }
    const ids = new Set(liveFiltered.map((event) => event.sessionId))
    return sessions
      .filter((session) => ids.has(session.id))
      .filter((session) => filters.classId === 'all' || session.classId === filters.classId)
  }, [classes, dataSource, demoSourceSessions, filters, liveFiltered, sessions])

  const availableSessions = useMemo(
    () =>
      (dataSource === 'demo' ? demoSourceSessions : sessions)
        .filter((session) => filters.schoolId === 'all' || session.schoolId === filters.schoolId)
        .filter((session) => filters.classId === 'all' || session.classId === filters.classId)
        .slice()
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [dataSource, demoSourceSessions, filters.classId, filters.schoolId, sessions],
  )

  const activeClasses = classes
    .filter((classroom) => !classroom.archived)
    .filter((classroom) => filters.schoolId === 'all' || classroom.schoolId === filters.schoolId)
  const recentSessions = relevantSessions
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  const errorRows = (Object.keys(metrics.errors) as (keyof typeof metrics.errors)[])
    .map((key) => ({
      key,
      label: errorCategoryLabels[key],
      color: errorCategoryColors[key],
      count: metrics.errors[key],
      share: metrics.errorTotal ? (metrics.errors[key] / metrics.errorTotal) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count)

  const topError = errorRows[0]
  const divisionShare = metrics.errorTotal
    ? (metrics.errors.division_remainder_error / metrics.errorTotal) * 100
    : 0
  const insights: { icon: typeof Lightbulb; text: string; tone: 'neutral' | 'positive' | 'warning' }[] = []
  if (hasData) {
    if (topError && topError.count > 0) {
      insights.push({
        icon: Target,
        tone: 'neutral',
        text: `Najczęściej występującym błędem w wybranym zakresie była kategoria „${topError.label}” — ${formatNumber(topError.count)} zdarzeń (${Math.round(topError.share)}% błędów).`,
      })
    } else {
      insights.push({
        icon: CheckCircle2,
        tone: 'positive',
        text: 'W wybranym zakresie nie odnotowano błędów w zatwierdzonych próbach. Warto sprawdzić, czy kolejne sesje zwiększają poziom trudności.',
      })
    }
    if (metrics.orderChange !== null && metrics.baselineOrder !== null) {
      const change = metrics.orderChange
      insights.push({
        icon: change >= 0 ? TrendingUp : TrendingDown,
        tone: change >= 0 ? 'positive' : 'warning',
        text: `W porównaniu z sesją startową poprawność kolejności działań ${change >= 0 ? 'wzrosła' : 'spadła'} o ${Math.abs(change).toLocaleString('pl-PL', { maximumFractionDigits: 0 })} pkt proc. (${formatPercent(metrics.baselineOrder)} → ${formatPercent(metrics.orderCorrectness)}).`,
      })
    }
    if (divisionShare >= 15) {
      insights.push({
        icon: Lightbulb,
        tone: 'warning',
        text: `Dzielenie z resztą stanowi ${Math.round(divisionShare)}% błędów. Warto przeprowadzić dodatkową rozgrzewkę dotyczącą dzielenia bez reszty.`,
      })
    } else if (metrics.reversedChange !== null && metrics.reversedChange > 0) {
      insights.push({
        icon: Sparkles,
        tone: 'positive',
        text: `Udział równań z odwróconym zapisem wzrósł o ${metrics.reversedChange.toLocaleString('pl-PL', { maximumFractionDigits: 0 })} pkt proc. względem sesji startowej.`,
      })
    }
  }
  if (insights.length === 0) {
    insights.push({
      icon: Info,
      tone: 'neutral',
      text: isLiveEmpty
        ? 'Brak danych do wygenerowania wniosków. Wykonaj ruch na planszy lub włącz dane pilotażu.'
        : 'Brak wystarczających danych do porównania. Wybierz szerszy zakres lub zakończ kolejną sesję.',
    })
  }

  const classLabel =
    filters.classId === 'all' ? 'wszystkie klasy' : getClass(filters.classId)?.name ?? 'wybrana klasa'
  const sourceLabel =
    dataSource === 'demo' ? 'Dane demonstracyjne' : 'Dane z bieżącej rozgrywki'
  const canShowTrend = metrics.roundSeries.filter((item) => item.order !== null).length >= 2
  const canShowTime = metrics.roundSeries.filter((item) => item.avgTime !== null).length >= 2
  const canShowStartFinal = metrics.startFinal.some((item) => item.start !== null || item.final !== null)
  const heatmapTotal = metrics.heatmap.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Przegląd</p>
            <Badge variant={dataSource === 'demo' ? 'gold' : 'teal'}>
              <span className={`h-1.5 w-1.5 rounded-full ${dataSource === 'demo' ? 'bg-gold-500' : 'bg-teal-500'}`} />
              {sourceLabel}
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">
            Dzień dobry! Zobacz, jak rozwija się Twoja klasa.
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {school?.name ?? 'Placówka demo'} · {classLabel} · zakres: {filters.period === 'all' ? 'cały pilotaż' : filters.period === '7d' ? 'ostatnie 7 dni' : 'ostatnie 14 dni'}
            {filters.phase !== 'all' ? ` · ${filters.phase === 'start' ? 'sesja startowa' : 'sesja finałowa'}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/panel/klasy?create=1" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            <Users className="h-3.5 w-3.5" />
            Dodaj klasę
          </Link>
          <Link to="/panel/sesje?create=1" className={buttonVariants({ size: 'md' })}>
            <Plus className="h-3.5 w-3.5" />
            Nowa sesja
          </Link>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-border bg-card p-3 shadow-soft">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="flex items-center gap-1.5 pr-1 text-[10px] font-semibold text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />
            Filtry
          </div>
          <FilterField label="Szkoła">
            <Select
              value={filters.schoolId}
              onChange={(event) => setFilter('schoolId', event.target.value)}
              className="h-8 min-w-[132px] text-[10px]"
              aria-label="Filtr szkoły"
            >
              <option value="all">Wszystkie szkoły</option>
              {schools.map((item) => (
                <option key={item.id} value={item.id}>{item.id} · {item.shortName}</option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Klasa">
            <Select
              value={filters.classId}
              onChange={(event) => setFilter('classId', event.target.value)}
              className="h-8 min-w-[110px] text-[10px]"
              aria-label="Filtr klasy"
            >
              <option value="all">Wszystkie klasy</option>
              {activeClasses.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>{classroom.name} · {classroom.schoolId}</option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Sesja">
            <Select
              value={filters.sessionId}
              onChange={(event) => setFilter('sessionId', event.target.value)}
              className="h-8 max-w-[220px] text-[10px]"
              aria-label="Filtr sesji"
            >
              <option value="all">Wszystkie sesje</option>
              {availableSessions.map((session) => (
                <option key={session.id} value={session.id}>{session.name} · {formatDate(session.date, 'day')}</option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Okres">
            <Select
              value={filters.period}
              onChange={(event) => setFilter('period', event.target.value as 'all' | '7d' | '14d')}
              className="h-8 text-[10px]"
              aria-label="Filtr okresu"
            >
              <option value="all">Cały pilotaż</option>
              <option value="14d">Ostatnie 14 dni</option>
              <option value="7d">Ostatnie 7 dni</option>
            </Select>
          </FilterField>
          <FilterField label="Faza">
            <Select
              value={filters.phase}
              onChange={(event) => setFilter('phase', event.target.value as 'all' | 'start' | 'final')}
              className="h-8 text-[10px]"
              aria-label="Filtr fazy pilotażu"
            >
              <option value="all">Start i finał</option>
              <option value="start">Sesja startowa</option>
              <option value="final">Sesja finałowa</option>
            </Select>
          </FilterField>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RefreshCcw className="h-3 w-3" />
              Wyczyść
            </Button>
          </div>
        </div>
      </div>

      <div
        className={
          dataSource === 'demo'
            ? 'mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gold/30 bg-gold-50/50 px-3 py-2 dark:border-gold-700/40 dark:bg-gold-700/10'
            : 'mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-teal-200 bg-teal-50/60 px-3 py-2 dark:border-teal-900 dark:bg-teal-900/20'
        }
      >
        <p className={`flex items-center gap-1.5 text-[10px] leading-4 ${dataSource === 'demo' ? 'text-gold-900/75 dark:text-gold-100/70' : 'text-teal-900/75 dark:text-teal-100/70'}`}>
          {dataSource === 'demo' ? <Database className="h-3 w-3 text-gold-600 dark:text-gold-400" /> : <Activity className="h-3 w-3 text-teal-600 dark:text-teal-400" />}
          {dataSource === 'demo'
            ? 'Dane demonstracyjne z fikcyjnego pilotażu referencyjnego. Nie są rzeczywistymi wynikami ani dowodem skuteczności dydaktycznej.'
            : `Dane z demonstratora zapisane lokalnie. ${liveEvents.length} ${pluralPl(liveEvents.length, 'zdarzenie', 'zdarzenia', 'zdarzeń')} w magazynie tej przeglądarki.`}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDataSource('demo')}
            className={`rounded px-2 py-1 text-[9px] font-semibold ${dataSource === 'demo' ? 'bg-gold/20 text-gold-700 dark:text-gold-300' : 'text-muted-foreground hover:bg-muted'}`}
          >
            Dane pilotażu
          </button>
          <button
            type="button"
            onClick={() => setDataSource('live')}
            className={`rounded px-2 py-1 text-[9px] font-semibold ${dataSource === 'live' ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300' : 'text-muted-foreground hover:bg-muted'}`}
          >
            Bieżąca rozgrywka
          </button>
        </div>
      </div>

      {!hasData && !isLiveEmpty ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Info className="h-3 w-3" />
            Brak danych dla wybranych filtrów. Wybierz inną klasę lub wyczyść filtry, aby zobaczyć pełny zestaw.
          </p>
          <button type="button" onClick={resetFilters} className="text-[9px] font-semibold text-primary hover:underline">
            Wyczyść filtry
          </button>
        </div>
      ) : null}

      {isLiveEmpty ? (
        <div className="mt-4">
          <EmptyState
            icon={Activity}
            title="Brak zdarzeń w bieżącej rozgrywce"
            description="Przełącz na dane pilotażu, aby zobaczyć wypełniony dashboard, albo wykonaj ruch na planszy. Zdarzenia pojawią się tutaj i przeliczą wskaźniki."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/gra" className={buttonVariants({ size: 'md' })}>
                  Otwórz planszę
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Button variant="outline" size="md" onClick={() => setDataSource('demo')}>
                  <Database className="h-3.5 w-3.5" />
                  Włącz dane pilotażu
                </Button>
              </div>
            }
          />
        </div>
      ) : null}

      <div className={`mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3 ${isLiveEmpty ? 'opacity-60' : ''}`}>
        <KpiWidget
          label="Skonstruowane równania"
          value={metrics.correct > 0 ? formatNumber(metrics.correct) : null}
          unit="równań"
          change={metrics.equationsChange}
          changeSuffix="%"
          caption={metrics.equationsChange !== null ? 'vs poprzednia runda' : 'brak porównania'}
          tooltip="Liczba unikalnych, zatwierdzonych poprawnych równań w wybranym zakresie. W danych demo: suma poprawnych równań z sesji."
          sparkline={metrics.roundSeries.map((item) => item.correct)}
          icon={BookOpenCheck}
          tone="primary"
          empty="Brak zatwierdzonych równań dla wybranych filtrów."
        />
        <KpiWidget
          label="Poprawność kolejności działań"
          value={metrics.orderCorrectness !== null ? formatPercent(metrics.orderCorrectness) : null}
          change={metrics.orderChange}
          changeSuffix="pp"
          caption={metrics.baselineOrder !== null ? 'start → finał' : 'brak porównania'}
          tooltip="Poprawne próby wymagające hierarchii działań podzielone przez wszystkie próby tego rodzaju. Wartość dla ostatniej rundy; zmiana względem sesji startowej."
          sparkline={metrics.roundSeries.map((item) => item.order)}
          icon={Target}
          tone="teal"
        />
        <KpiWidget
          label="Średni czas konstrukcji"
          value={metrics.avgTime !== null ? String(Math.round(metrics.avgTime)) : null}
          unit="s"
          change={metrics.timeChange}
          changeSuffix="%"
          invertChange
          caption={metrics.timeChange !== null ? (metrics.timeChange < 0 ? 'krócej niż na starcie' : 'dłużej niż na starcie') : 'brak porównania'}
          tooltip="Średnia czasu unikalnych poprawnych ruchów, ważona liczbą poprawnych równań. Zmiana procentowa względem sesji startowej."
          sparkline={metrics.roundSeries.map((item) => item.avgTime)}
          icon={Clock3}
          tone="cyan"
        />
        <KpiWidget
          label="Równania odwrócone"
          value={metrics.reversedShare !== null ? formatPercent(metrics.reversedShare) : null}
          change={metrics.reversedChange}
          changeSuffix="pp"
          caption={metrics.baselineReversed !== null ? 'udział w poprawnych' : 'brak porównania'}
          tooltip="Poprawne równania z wynikiem po lewej stronie i działaniem po prawej, podzielone przez liczbę wszystkich poprawnych równań."
          sparkline={metrics.roundSeries.map((item) => item.reversed)}
          icon={Sparkles}
          tone="gold"
        />
        <KpiWidget
          label="Zakończone sesje"
          value={formatNumber(metrics.completedSessions)}
          unit="sesji"
          change={null}
          caption={`${metrics.activeSessions} ${pluralPl(metrics.activeSessions, 'aktywna', 'aktywne', 'aktywnych')} · ${metrics.plannedSessions} ${pluralPl(metrics.plannedSessions, 'zaplanowana', 'zaplanowane', 'zaplanowanych')}`}
          tooltip="Liczba sesji ze statusem „zakończona” w wybranym zakresie. Sesje zaplanowane i aktywne nie są wliczane."
          sparkline={metrics.roundSeries.map((item) => item.correct)}
          icon={CheckCircle2}
          tone="slate"
        />
        <KpiWidget
          label="Ukończenie pilotażu"
          value={
            dataSource === 'demo' && metrics.pilotCompletion !== null
              ? formatPercent(metrics.pilotCompletion)
              : null
          }
          change={null}
          caption={
            dataSource === 'demo' && metrics.classesTotal
              ? `${metrics.classesCompleted} z ${metrics.classesTotal} klas z pełnym cyklem`
              : 'brak danych dla bieżącej rozgrywki'
          }
          tooltip="Liczba grup, które ukończyły wymagany cykl pięciu rund, podzielona przez liczbę grup zgłoszonych. Wskaźnik nie mierzy frekwencji ani wyników uczniów."
          icon={BarChart3}
          tone="gold"
        />
      </div>

      <div className="mt-4 grid gap-2.5 xl:grid-cols-2">
        <ChartCard title="Poprawność w kolejnych sesjach" description="Odsetek poprawnych prób wymagających kolejności działań." badge="trend">
          {canShowTrend ? (
            <OrderTrendChart data={metrics.roundSeries} />
          ) : (
            <ChartEmpty text="Potrzebne są co najmniej dwie rundy z danymi, aby pokazać trend." />
          )}
        </ChartCard>
        <ChartCard title="Średni czas ruchu" description="Czas konstrukcji poprawnego równania w kolejnych rundach." badge="trend">
          {canShowTime ? (
            <TimeTrendChart data={metrics.roundSeries} />
          ) : (
            <ChartEmpty text="Za mało poprawnych ruchów, aby pokazać zmianę czasu." />
          )}
        </ChartCard>
      </div>

      <div className="mt-2.5 grid gap-2.5 xl:grid-cols-[1.15fr_0.85fr]">
        <ChartCard title="Aktywność klas" description="Liczba poprawnych równań w wybranym zakresie." badge="klasy">
          {metrics.classActivity.length ? (
            <ClassActivityChart data={metrics.classActivity} />
          ) : (
            <ChartEmpty text="Brak klas z zatwierdzonymi równaniami w tym zakresie." />
          )}
        </ChartCard>
        <ChartCard title="Struktura błędów" description="Kategorie błędów w zatwierdzonych próbach." badge="analiza">
          {metrics.errorTotal > 0 ? (
            <ErrorDonutChart errors={metrics.errors} />
          ) : (
            <ChartEmpty text="Brak błędów lub brak zatwierdzonych prób w wybranym zakresie." />
          )}
        </ChartCard>
      </div>

      <div className="mt-2.5 grid gap-2.5 xl:grid-cols-2">
        <ChartCard title="Start vs finał" description="Porównanie sesji startowej i finałowej." badge="porównanie">
          {canShowStartFinal ? (
            <StartFinalChart data={metrics.startFinal} />
          ) : (
            <ChartEmpty text="Brak pary sesji startowej i finałowej w wybranym zakresie." />
          )}
          <div className="mt-1 grid grid-cols-3 gap-2 border-t border-border pt-2.5">
            {[
              { label: 'Kolejność', value: metrics.orderChange, suffix: 'pp' },
              { label: 'Czas', value: metrics.timeChange, suffix: '%' },
              { label: 'Odwrócone', value: metrics.reversedChange, suffix: 'pp' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">{item.label}</p>
                <p className={`mt-0.5 font-mono text-[11px] font-semibold ${item.value !== null && item.value > 0 ? 'text-teal-600 dark:text-teal-400' : item.value !== null && item.value < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
                  {item.value === null ? '—' : `${item.value > 0 ? '+' : ''}${item.value.toLocaleString('pl-PL', { maximumFractionDigits: 0 })}${item.suffix}`}
                </p>
              </div>
            ))}
          </div>
        </ChartCard>
        <ChartCard title="Aktywność w dniach pilotażu" description="Intensywność prób według placówki i dnia." badge="heatmapa">
          {heatmapTotal > 0 ? (
            <ActivityHeatmap data={metrics.heatmap} schools={schools} />
          ) : (
            <ChartEmpty text="Heatmapa pojawi się po sesjach rozłożonych w kolejnych dniach pilotażu." />
          )}
        </ChartCard>
      </div>

      <div className="mt-2.5 grid gap-2.5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold">Analiza błędów matematycznych</p>
              <p className="mt-0.5 text-[9px] text-muted-foreground">{formatNumber(metrics.errorTotal)} błędów w {formatNumber(metrics.attempts)} próbach</p>
            </div>
            <Badge variant="neutral" className="text-[8px]">kategorie</Badge>
          </div>
          <div className="mt-3 space-y-2">
            {errorRows.map((row) => (
              <div key={row.key}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: row.color }} />
                    <span className="truncate text-[9px] text-muted-foreground">{row.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[9px] font-medium">{formatNumber(row.count)}</span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${row.share}%`, backgroundColor: row.color }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded border border-border bg-muted/30 p-2 text-[8px] leading-3.5 text-muted-foreground">
            Kategorie błędów pochodzą z walidatora demonstratora. Nie są diagnozą trudności ucznia.
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold">
                <Lightbulb className="h-3.5 w-3.5 text-gold-600" />
                Wnioski dla nauczyciela
              </p>
              <p className="mt-0.5 text-[9px] text-muted-foreground">Automatyczne podsumowanie wybranych danych</p>
            </div>
            <Badge variant={dataSource === 'demo' ? 'gold' : 'teal'} className="text-[8px]">
              {dataSource === 'demo' ? 'dane demo' : 'dane bieżące'}
            </Badge>
          </div>
          <div className="mt-3 space-y-2">
            {insights.slice(0, 3).map((insight, index) => {
              const Icon = insight.icon
              return (
                <div
                  key={`${insight.text}-${index}`}
                  className={
                    insight.tone === 'positive'
                      ? 'flex items-start gap-2.5 rounded-lg border border-teal-200 bg-teal-50/50 p-3 dark:border-teal-900 dark:bg-teal-900/15'
                      : insight.tone === 'warning'
                        ? 'flex items-start gap-2.5 rounded-lg border border-gold/30 bg-gold-50/50 p-3 dark:border-gold-700/40 dark:bg-gold-700/10'
                        : 'flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3'
                  }
                >
                  <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${insight.tone === 'positive' ? 'text-teal-600' : insight.tone === 'warning' ? 'text-gold-600' : 'text-primary'}`} />
                  <p className="text-[10px] leading-5 text-muted-foreground">{insight.text}</p>
                </div>
              )
            })}
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[8px] leading-3.5 text-muted-foreground">
            <Info className="mt-0.5 h-2.5 w-2.5 shrink-0" />
            Wnioski są podsumowaniem danych, nie diagnozą psychologiczną ani medyczną. Nie stanowią dowodu
            skuteczności dydaktycznej.
          </p>
        </Card>
      </div>

      <Card className="mt-2.5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border p-4">
          <div>
            <p className="text-[11px] font-semibold">Sesje w wybranym zakresie</p>
            <p className="mt-0.5 text-[9px] text-muted-foreground">Wybrany zakres i źródło danych</p>
          </div>
          <Link to="/panel/sesje" className="inline-flex items-center gap-1 text-[9px] font-semibold text-primary hover:underline">
            Wszystkie sesje
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {recentSessions.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-muted/40 text-[8px] uppercase tracking-[0.08em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-semibold">Sesja</th>
                  <th className="px-4 py-2 font-semibold">Klasa</th>
                  <th className="px-4 py-2 font-semibold">Data</th>
                  <th className="px-4 py-2 text-right font-semibold">Próby</th>
                  <th className="px-4 py-2 text-right font-semibold">Poprawne</th>
                  <th className="px-4 py-2 font-semibold">Status</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentSessions.map((session) => (
                  <tr key={session.id} className="text-[10px] transition hover:bg-muted/20">
                    <td className="px-4 py-2.5 font-medium">{session.name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{getClass(session.classId)?.name ?? '—'}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{formatDate(session.date)}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{formatNumber(session.attempts)}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{formatNumber(session.correct)}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant={session.status === 'completed' ? 'success' : session.status === 'active' ? 'teal' : 'neutral'} className="text-[8px]">
                        {session.status === 'completed' ? 'zakończona' : session.status === 'active' ? 'aktywna' : 'zaplanowana'}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {session.status === 'completed' ? (
                        <Link to={`/panel/raporty?session=${session.id}`} className="text-[9px] font-semibold text-primary hover:underline">
                          Raport
                        </Link>
                      ) : (
                        <Link to="/panel/sesje" className="text-[9px] font-semibold text-muted-foreground hover:text-foreground">
                          Otwórz
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState
              icon={BarChart3}
              title="Brak sesji w wybranym zakresie"
              description="Zmień filtry lub utwórz nową sesję treningową dla klasy."
              className="border-0 bg-transparent py-6"
              action={<Link to="/panel/sesje?create=1" className={buttonVariants({ size: 'sm' })}>Utwórz sesję</Link>}
            />
          </div>
        )}
      </Card>

      <p className="mt-4 text-right text-[9px] text-muted-foreground">
        Ostatnia aktualizacja: {new Intl.DateTimeFormat('pl-PL', { hour: '2-digit', minute: '2-digit' }).format(new Date())} ·
        dane lokalne przeglądarki · {formatSeconds(metrics.avgTime)} średni czas ruchu
      </p>
    </div>
  )
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[8px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function ChartCard({
  title,
  description,
  badge,
  children,
}: {
  title: string
  description: string
  badge: string
  children: ReactNode
}) {
  return (
    <Card className="p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold">{title}</p>
          <p className="mt-0.5 text-[9px] text-muted-foreground">{description}</p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{badge}</span>
      </div>
      {children}
    </Card>
  )
}

function ChartEmpty({ text }: { text: string }) {
  return (
    <div className="flex h-[250px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center">
      <TrendingUp className="h-4 w-4 text-muted-foreground/50" />
      <p className="max-w-xs text-[10px] leading-4 text-muted-foreground">{text}</p>
    </div>
  )
}