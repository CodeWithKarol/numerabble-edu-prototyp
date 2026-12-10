import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  Lightbulb,
  Loader2,
  Printer,
} from 'lucide-react'
import {
  computeDemoMetrics,
  errorCategoryColors,
  errorCategoryLabels,
} from '../../data/demo'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import {
  ErrorDonutChart,
  OrderTrendChart,
  StartFinalChart,
  TimeTrendChart,
} from '../../components/panel/charts'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Select,
  Textarea,
  Tabs,
  TabsList,
  TabsTrigger,
} from '../../components/ui'
import {
  downloadTextFile,
  formatDate,
  formatNumber,
  formatPercent,
  formatSeconds,
  pluralPl,
  toCsv,
} from '../../lib/utils'

type Scope = 'pilot' | 'class' | 'session'
type Period = 'all' | '7d' | '14d'

interface ReportSelection {
  scope: Scope
  classId: string
  sessionId: string
  period: Period
}

export function ReportsPage() {
  const { sessions, classes, schools, getSchool, getClass } = useData()
  const { teacher } = useAuth()
  const { toast } = useToast()
  const [params] = useSearchParams()
  const querySession = params.get('session')
  const initialSession = sessions.find((session) => session.id === querySession)
  const [tab, setTab] = useState<'report' | 'onepager'>('report')
  const [selection, setSelection] = useState<ReportSelection>({
    scope: initialSession ? 'session' : 'pilot',
    classId: initialSession?.classId ?? classes[0]?.id ?? '',
    sessionId: initialSession?.id ?? sessions[0]?.id ?? '',
    period: 'all',
  })
  const [generated, setGenerated] = useState<ReportSelection>(selection)
  const [loading, setLoading] = useState(false)
  const [comment, setComment] = useState('')
  const [commentSaved, setCommentSaved] = useState(false)
  const [generatedAt, setGeneratedAt] = useState(new Date())

  const commentKey = `numerabble.edu.report-comment.${generated.scope}.${generated.classId}.${generated.sessionId}`

  useEffect(() => {
    const stored = localStorage.getItem(commentKey)
    setComment(stored ?? '')
    setCommentSaved(false)
  }, [commentKey])

  useEffect(() => {
    if (initialSession) {
      setSelection({
        scope: 'session',
        classId: initialSession.classId,
        sessionId: initialSession.id,
        period: 'all',
      })
      setGenerated({
        scope: 'session',
        classId: initialSession.classId,
        sessionId: initialSession.id,
        period: 'all',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const classOptions = classes.filter((classroom) => !classroom.archived)
  const sessionOptions = sessions
    .filter((session) => selection.classId === 'all' || session.classId === selection.classId)
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const reportSessions = useMemo(() => {
    let base = sessions
    if (generated.scope === 'pilot') base = sessions.filter((session) => session.demo && session.status === 'completed')
    else if (generated.scope === 'class') base = sessions.filter((session) => session.classId === generated.classId)
    else base = sessions.filter((session) => session.id === generated.sessionId)
    if (generated.period !== 'all') {
      const reference = base.length ? Math.max(...base.map((session) => new Date(session.date).getTime())) : Date.now()
      const days = generated.period === '7d' ? 7 : 14
      base = base.filter((session) => new Date(session.date).getTime() >= reference - days * 86400000)
    }
    return base.filter((session) => session.status === 'completed')
  }, [generated, sessions])

  const metrics = useMemo(
    () =>
      computeDemoMetrics(reportSessions, classes, schools, {
        schoolId: 'all',
        classId: 'all',
        sessionId: 'all',
        period: 'all',
        phase: 'all',
      }),
    [reportSessions, classes, schools],
  )

  const completed = reportSessions.filter((session) => session.status === 'completed')
  const reportSchools = [...new Set(reportSessions.map((session) => session.schoolId))]
  const reportClasses = [...new Set(reportSessions.map((session) => session.classId))]
  const sourceIsLive = reportSessions.some((session) => !session.demo)
  const periodStart = reportSessions.length
    ? new Date(Math.min(...reportSessions.map((session) => new Date(session.date).getTime())))
    : null
  const periodEnd = reportSessions.length
    ? new Date(Math.max(...reportSessions.map((session) => new Date(session.date).getTime())))
    : null
  const reportTitle =
    generated.scope === 'pilot'
      ? 'Raport zbiorczy pilotażu'
      : generated.scope === 'class'
        ? `Raport klasy ${getClass(generated.classId)?.name ?? ''}`
        : `Raport sesji: ${sessions.find((session) => session.id === generated.sessionId)?.name ?? ''}`
  const schoolName =
    generated.scope === 'pilot'
      ? '4 placówki · SP-01, SP-02, LO-01, LO-02'
      : generated.scope === 'class'
        ? getSchool(getClass(generated.classId)?.schoolId ?? '')?.name ?? 'Placówka demo'
        : getSchool(reportSessions[0]?.schoolId ?? '')?.name ?? 'Placówka demo'

  const conclusions = buildConclusions(metrics, sourceIsLive)
  const errorRows = (Object.keys(metrics.errors) as (keyof typeof metrics.errors)[])
    .map((key) => ({
      key,
      label: errorCategoryLabels[key],
      count: metrics.errors[key],
      color: errorCategoryColors[key],
      share: metrics.errorTotal ? (metrics.errors[key] / metrics.errorTotal) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count)

  const handleGenerate = async () => {
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    setGenerated(selection)
    setGeneratedAt(new Date())
    setLoading(false)
    toast({
      title: 'Raport wygenerowany',
      description: 'Widok można wydrukować, zapisać jako PDF lub wyeksportować dane do CSV.',
      variant: 'success',
    })
  }

  const handleSaveComment = () => {
    localStorage.setItem(commentKey, comment)
    setCommentSaved(true)
    toast({ title: 'Komentarz zapisany lokalnie', description: 'W prototypie komentarz nie opuszcza przeglądarki.', variant: 'success' })
    window.setTimeout(() => setCommentSaved(false), 2200)
  }

  const exportCsv = () => {
    if (!reportSessions.length) {
      toast({ title: 'Brak danych do eksportu', description: 'Wybierz zakres z co najmniej jedną sesją.', variant: 'error' })
      return
    }
    const rows: (string | number)[][] = [
      ['Raport', reportTitle],
      ['Wygenerowano', generatedAt.toISOString()],
      ['Źródło', sourceIsLive ? 'Dane bieżącej rozgrywki (lokalne)' : 'Dane demonstracyjne'],
      ['Okres', periodStart && periodEnd ? `${formatDate(periodStart.toISOString())} – ${formatDate(periodEnd.toISOString())}` : 'brak danych'],
      [],
      ['Sesja', 'Data', 'Klasa', 'Szkoła', 'Typ', 'Status', 'Próby', 'Poprawne', 'Kolejność działań %', 'Średni czas (s)', 'Równania odwrócone'],
      ...reportSessions
        .slice()
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map((session) => [
          session.name,
          formatDate(session.date),
          getClass(session.classId)?.name ?? '',
          session.schoolId,
          session.type,
          session.status,
          session.attempts,
          session.correct,
          session.orderAttempts ? ((session.orderCorrect / session.orderAttempts) * 100).toFixed(1) : '',
          session.avgTimeSeconds || '',
          session.reversedCount,
        ]),
      [],
      ['Komentarz nauczyciela', comment],
    ]
    downloadTextFile(`numerabble-raport-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows), 'text/csv;charset=utf-8')
    toast({ title: 'Eksport CSV gotowy', description: `${reportSessions.length} sesji i komentarz nauczyciela.`, variant: 'success' })
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4 no-print">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Raporty</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Raport pilotażowy i one-pager</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Generuj raport dla klasy, sesji lub całego pilotażu. Eksportuj CSV i zapisuj PDF przez wydruk.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" />
            Eksport CSV
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" />
            Drukuj / PDF
          </Button>
          <Button onClick={handleGenerate} disabled={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
            {loading ? 'Generuję…' : 'Generuj raport'}
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 no-print">
        <Tabs value={tab} onValueChange={(value) => setTab(value as 'report' | 'onepager')}>
          <TabsList>
            <TabsTrigger value="report">Raport</TabsTrigger>
            <TabsTrigger value="onepager">Investor One-Pager</TabsTrigger>
          </TabsList>
        </Tabs>
        <Badge variant={tab === 'onepager' || !sourceIsLive ? 'gold' : 'teal'}>
          {tab === 'onepager' || !sourceIsLive ? 'Dane demonstracyjne' : 'Dane bieżącej rozgrywki'}
        </Badge>
      </div>

      {tab === 'onepager' ? (
        <InvestorOnePager onPrint={() => window.print()} />
      ) : (
        <>
          <Card className="mt-3 p-4 no-print">
            <div className="flex flex-wrap items-end gap-2.5">
              <Field label="Zakres raportu" className="min-w-[170px]">
                <Select
                  value={selection.scope}
                  onChange={(event) => {
                    const scope = event.target.value as Scope
                    setSelection((current) => ({
                      ...current,
                      scope,
                      classId: scope === 'pilot' ? 'all' : current.classId || classOptions[0]?.id || '',
                    }))
                  }}
                  className="h-9 text-[10px]"
                  aria-label="Zakres raportu"
                >
                  <option value="pilot">Cały pilotaż</option>
                  <option value="class">Wybrana klasa</option>
                  <option value="session">Wybrana sesja</option>
                </Select>
              </Field>
              {selection.scope !== 'pilot' ? (
                <Field label="Klasa" className="min-w-[150px]">
                  <Select
                    value={selection.classId}
                    onChange={(event) => {
                      const classId = event.target.value
                      const firstSession = sessions.find((session) => session.classId === classId)
                      setSelection((current) => ({ ...current, classId, sessionId: firstSession?.id ?? '' }))
                    }}
                    className="h-9 text-[10px]"
                  >
                    {classOptions.map((classroom) => (
                      <option key={classroom.id} value={classroom.id}>{classroom.name} · {classroom.schoolId}</option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              {selection.scope === 'session' ? (
                <Field label="Sesja" className="min-w-[230px]">
                  <Select
                    value={selection.sessionId}
                    onChange={(event) => setSelection((current) => ({ ...current, sessionId: event.target.value }))}
                    className="h-9 max-w-[280px] text-[10px]"
                  >
                    {sessionOptions.map((session) => (
                      <option key={session.id} value={session.id}>{session.name} · {formatDate(session.date)}</option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              <Field label="Okres" className="min-w-[130px]">
                <Select
                  value={selection.period}
                  onChange={(event) => setSelection((current) => ({ ...current, period: event.target.value as Period }))}
                  className="h-9 text-[10px]"
                >
                  <option value="all">Cały okres</option>
                  <option value="14d">Ostatnie 14 dni</option>
                  <option value="7d">Ostatnie 7 dni</option>
                </Select>
              </Field>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[9px] text-muted-foreground">
                  {periodStart && periodEnd ? `${formatDate(periodStart.toISOString())} – ${formatDate(periodEnd.toISOString())}` : 'brak sesji'}
                </span>
                <Button size="sm" onClick={handleGenerate} disabled={loading}>
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BarChart3 className="h-3.5 w-3.5" />}
                  Generuj
                </Button>
              </div>
            </div>
          </Card>

          {loading ? (
            <ReportSkeleton />
          ) : reportSessions.length === 0 ? (
            <EmptyState
              className="mt-3"
              icon={FileText}
              title="Brak sesji w wybranym zakresie"
              description="Zmień zakres raportu lub wybierz klasę z co najmniej jedną sesją. Dane demonstracyjne zawierają pełny cykl pilotażu."
              action={
                <Button variant="outline" onClick={() => {
                  setSelection({ scope: 'pilot', classId: 'all', sessionId: sessions[0]?.id ?? '', period: 'all' })
                  setGenerated({ scope: 'pilot', classId: 'all', sessionId: sessions[0]?.id ?? '', period: 'all' })
                }}>
                  Przywróć raport pilotażu
                </Button>
              }
            />
          ) : (
            <div
              className="print-report mt-3 rounded-xl border border-border bg-white p-5 text-[#142033] shadow-soft sm:p-8"
              style={
                {
                  '--background': '210 40% 98%',
                  '--foreground': '217 33% 17%',
                  '--card': '0 0% 100%',
                  '--card-foreground': '217 33% 17%',
                  '--muted': '210 20% 96%',
                  '--muted-foreground': '215 16% 47%',
                  '--border': '214 32% 91%',
                } as CSSProperties
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary pb-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1728] text-white">
                    <span className="font-display text-sm font-extrabold">N</span>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#1689AD]">NUMERABBLE EDU</p>
                    <h2 className="mt-0.5 font-display text-xl font-semibold tracking-tight">{reportTitle}</h2>
                    <p className="mt-0.5 text-[9px] text-[#64748B]">Program pilotażowy 2027 · raport demonstracyjny</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={sourceIsLive ? 'teal' : 'gold'} className="text-[8px]">
                    {sourceIsLive ? 'Dane bieżącej rozgrywki' : 'Dane demonstracyjne'}
                  </Badge>
                  <p className="mt-1.5 text-[8px] text-[#64748B]">Wygenerowano {generatedAt.toLocaleString('pl-PL')}</p>
                  <p className="text-[8px] text-[#64748B]">Koordynator: {teacher.name}</p>
                </div>
              </div>

              <div className="grid gap-3 border-b border-[#E2E8F0] py-4 text-[9px] sm:grid-cols-4">
                <div>
                  <p className="font-semibold uppercase tracking-[0.06em] text-[#64748B]">Placówka</p>
                  <p className="mt-1 font-medium">{schoolName}</p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.06em] text-[#64748B]">Okres</p>
                  <p className="mt-1 font-medium">{periodStart && periodEnd ? `${formatDate(periodStart.toISOString())} – ${formatDate(periodEnd.toISOString())}` : '—'}</p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.06em] text-[#64748B]">Klasy / placówki</p>
                  <p className="mt-1 font-medium">{reportClasses.length} / {reportSchools.length}</p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.06em] text-[#64748B]">Sesje</p>
                  <p className="mt-1 font-medium">{completed.length} {pluralPl(completed.length, 'zakończona', 'zakończone', 'zakończonych')} z {reportSessions.length}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 py-4 sm:grid-cols-3">
                {[
                  { label: 'Skonstruowane równania', value: formatNumber(metrics.correct), sub: `${formatNumber(metrics.attempts)} zatwierdzonych prób` },
                  { label: 'Kolejność działań', value: formatPercent(metrics.orderCorrectness), sub: metrics.orderChange !== null ? `${metrics.orderChange > 0 ? '+' : ''}${metrics.orderChange.toFixed(0)} pkt proc. vs start` : 'brak porównania' },
                  { label: 'Średni czas ruchu', value: formatSeconds(metrics.avgTime), sub: metrics.timeChange !== null ? `${metrics.timeChange.toFixed(0)}% vs start` : 'brak porównania' },
                  { label: 'Równania odwrócone', value: formatPercent(metrics.reversedShare), sub: metrics.reversedChange !== null ? `${metrics.reversedChange > 0 ? '+' : ''}${metrics.reversedChange.toFixed(0)} pkt proc. vs start` : 'brak porównania' },
                  { label: 'Zakończone sesje', value: formatNumber(metrics.completedSessions), sub: `${metrics.activeSessions} aktywnych` },
                  {
                    label: 'Ukończenie cyklu',
                    value:
                      generated.scope === 'session'
                        ? 'Nie dotyczy'
                        : metrics.classesTotal
                          ? formatPercent(metrics.pilotCompletion)
                          : 'Brak danych',
                    sub:
                      generated.scope === 'session'
                        ? 'raport pojedynczej sesji'
                        : `${metrics.classesCompleted} z ${metrics.classesTotal} klas`,
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.05em] text-[#64748B]">{kpi.label}</p>
                    <p className="mt-1 font-display text-lg font-semibold leading-none text-[#142033]">{kpi.value}</p>
                    <p className="mt-1 text-[8px] text-[#64748B]">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {metrics.roundSeries.length > 1 ? (
                <div className="grid gap-3 border-t border-[#E2E8F0] py-4 sm:grid-cols-2 print-break-avoid">
                  <div>
                    <p className="text-[10px] font-semibold">Poprawność kolejności działań w rundach</p>
                    <p className="mb-1 text-[8px] text-[#64748B]">Dane demonstracyjne · ostatnia runda vs start</p>
                    <OrderTrendChart data={metrics.roundSeries} light />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold">Średni czas konstrukcji ruchu</p>
                    <p className="mb-1 text-[8px] text-[#64748B]">Sekundy, tylko poprawne ruchy</p>
                    <TimeTrendChart data={metrics.roundSeries} light />
                  </div>
                </div>
              ) : (
                <div className="border-t border-[#E2E8F0] py-4 text-[9px] text-[#64748B]">
                  Raport dotyczy pojedynczej sesji. Trendy między rundami będą dostępne po wybraniu klasy lub całego pilotażu.
                </div>
              )}

              <div className="grid gap-4 border-t border-[#E2E8F0] py-4 sm:grid-cols-[1.05fr_0.95fr] print-break-avoid">
                <div>
                  <p className="text-[10px] font-semibold">Porównanie startu i finału</p>
                  <p className="mb-1 text-[8px] text-[#64748B]">Wartości procentowe dla wybranych wskaźników</p>
                  {generated.scope === 'session' ? (
                    <p className="py-8 text-center text-[9px] text-[#64748B]">
                      Raport dotyczy pojedynczej sesji — porównanie start–finał wymaga co najmniej dwóch rund.
                    </p>
                  ) : metrics.startFinal.some((item) => item.start !== null && item.final !== null) ? (
                    <StartFinalChart data={metrics.startFinal} light />
                  ) : (
                    <p className="py-8 text-center text-[9px] text-[#64748B]">Brak danych do porównania start–finał.</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-semibold">Struktura błędów</p>
                  <p className="mb-1 text-[8px] text-[#64748B]">Kategorie z walidatora demonstratora</p>
                  {metrics.errorTotal > 0 ? (
                    <ErrorDonutChart errors={metrics.errors} />
                  ) : (
                    <p className="py-8 text-center text-[9px] text-[#64748B]">Brak błędów w wybranym zakresie.</p>
                  )}
                  <div className="mt-2 space-y-1">
                    {errorRows.filter((row) => row.count > 0).slice(0, 4).map((row) => (
                      <div key={row.key} className="flex items-center justify-between text-[8px]">
                        <span className="flex items-center gap-1.5 text-[#64748B]"><span className="h-1.5 w-1.5 rounded-sm" style={{ backgroundColor: row.color }} />{row.label}</span>
                        <span className="font-mono">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] py-4">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold"><Lightbulb className="h-3 w-3 text-[#C98212]" /> Wnioski</p>
                <div className="mt-2 space-y-1.5">
                  {conclusions.map((conclusion) => (
                    <p key={conclusion} className="flex items-start gap-2 text-[9px] leading-4 text-[#475569]">
                      <CheckCircle2 className="mt-0.5 h-2.5 w-2.5 shrink-0 text-teal-600" />
                      {conclusion}
                    </p>
                  ))}
                </div>
                <p className="mt-2 text-[8px] leading-3.5 text-[#64748B]">
                  Wnioski są automatycznym podsumowaniem wybranych danych. Nie stanowią diagnozy psychologicznej
                  ani medycznej, nie dowodzą skuteczności dydaktycznej i wymagają interpretacji nauczyciela.
                </p>
              </div>

              <div className="border-t border-[#E2E8F0] py-4">
                <p className="text-[10px] font-semibold">Komentarz nauczyciela</p>
                <p className="mt-0.5 text-[8px] text-[#64748B]">
                  Kontekst jest ważniejszy niż sama liczba. Zapisz obserwację, którą chcesz omówić z klasą lub dyrekcją.
                </p>
                <Textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Np. uczniowie najczęściej mylili kolejność działań w równaniach z dzieleniem. Warto wrócić do wirtualnych nawiasów…"
                  className="mt-2 min-h-[80px] border-[#E2E8F0] bg-[#F8FAFC] text-[10px] text-[#142033] placeholder:text-[#94A3B8]"
                  maxLength={800}
                />
                <div className="mt-2 hidden whitespace-pre-line rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[9px] leading-4 text-[#475569] print:block">
                  {comment.trim() || 'Brak komentarza nauczyciela.'}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 no-print">
                  <span className="text-[8px] text-[#64748B]">Komentarz zapisuje się lokalnie w przeglądarce.</span>
                  <Button size="sm" variant="outline" onClick={handleSaveComment}>
                    {commentSaved ? <CheckCircle2 className="h-3 w-3 text-teal-600" /> : <FileText className="h-3 w-3" />}
                    {commentSaved ? 'Zapisano' : 'Zapisz komentarz'}
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-[7px] leading-3 text-[#94A3B8]">
                <span>NUMERABBLE EDU · raport demonstracyjny · {formatDate(generatedAt.toISOString(), 'long')}</span>
                <span>Dane fikcyjne / lokalne. Nie stanowią oficjalnego wyniku pilotażu ani dowodu skuteczności.</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function buildConclusions(metrics: ReturnType<typeof computeDemoMetrics>, live: boolean) {
  const messages: string[] = []
  if (!metrics.attempts) {
    return ['Brak wystarczających danych do sformułowania wniosków. Wybierz zakres z zakończonymi sesjami lub wykonaj ruchy na planszy.']
  }
  const top = (Object.keys(metrics.errors) as (keyof typeof metrics.errors)[])
    .map((key) => ({ key, count: metrics.errors[key], label: errorCategoryLabels[key] }))
    .sort((a, b) => b.count - a.count)[0]
  if (top?.count) {
    messages.push(`Najczęściej występującą kategorią błędu była „${top.label}” (${top.count} zdarzeń). Warto omówić ją na początku kolejnej sesji.`)
  } else {
    messages.push('W wybranym zakresie nie odnotowano błędów w zatwierdzonych próbach. Należy pamiętać, że brak błędów nie jest dowodem trwałego opanowania umiejętności.')
  }
  if (metrics.orderChange !== null && metrics.orderCorrectness !== null) {
    messages.push(`Poprawność kolejności działań zmieniła się o ${metrics.orderChange > 0 ? '+' : ''}${metrics.orderChange.toFixed(0)} pkt proc. względem sesji startowej (${formatPercent(metrics.baselineOrder)} → ${formatPercent(metrics.orderCorrectness)}).`)
  } else {
    messages.push('Brak pary sesji startowej i finałowej w wybranym zakresie, więc nie obliczono zmiany względem startu.')
  }
  const divisionShare = metrics.errorTotal ? (metrics.errors.division_remainder_error / metrics.errorTotal) * 100 : 0
  if (divisionShare >= 15) {
    messages.push(`Dzielenie z resztą odpowiada za ${divisionShare.toFixed(0)}% błędów. Warto zaplanować dodatkową rozgrzewkę z dzielenia bez reszty.`)
  } else if (metrics.reversedChange !== null && metrics.reversedChange > 0) {
    messages.push(`Udział równań odwróconych wzrósł o ${metrics.reversedChange.toFixed(0)} pkt proc. To dobry punkt wyjścia do rozmowy o relacyjnym znaczeniu znaku równości.`)
  } else {
    messages.push('Warto porównać obserwacje z lekcji z danymi z sesji. Same wskaźniki nie opisują przyczyn błędów.')
  }
  if (live) messages.push('Raport obejmuje dane z bieżącej rozgrywki lokalnej. Nie są to wyniki rzeczywistego pilotażu.')
  return messages.slice(0, 4)
}

function ReportSkeleton() {
  return (
    <div className="mt-3 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
        Generowanie raportu z wybranych sesji…
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-20 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
      <div className="mt-3 h-52 animate-pulse rounded-lg bg-muted" />
    </div>
  )
}

function InvestorOnePager({ onPrint }: { onPrint: () => void }) {
  const { sessions: allSessions, classes, schools } = useData()
  const sessions = allSessions.filter((session) => session.demo && session.status === 'completed')
  const metrics = computeDemoMetrics(sessions, classes, schools, {
    schoolId: 'all',
    classId: 'all',
    sessionId: 'all',
    period: 'all',
    phase: 'all',
  })
  return (
    <div className="mt-3">
      <div className="mb-2 flex items-center justify-between no-print">
        <p className="text-[10px] text-muted-foreground">Widok inwestorski · dane demonstracyjne · gotowy do druku</p>
        <Button size="sm" variant="outline" onClick={onPrint}>
          <Printer className="h-3 w-3" />
          Drukuj one-pager
        </Button>
      </div>
      <div className="print-onepager overflow-hidden rounded-xl border border-white/10 bg-navy text-white shadow-elevated">
        <div className="relative border-b border-white/10 p-6 sm:p-9">
          <div className="absolute inset-0 surface-grid opacity-40" aria-hidden="true" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyan">NUMERABBLE EDU · 2027</p>
              <h2 className="mt-2 max-w-xl font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                Matematyka, która wymaga działania — nie odtwarzania.
              </h2>
              <p className="mt-2 max-w-lg text-[11px] leading-5 text-white/45">
                Strategiczna gra matematyczna i panel nauczyciela dla pierwszego pilotażu szkolnego.
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-right">
              <p className="text-[8px] uppercase tracking-[0.1em] text-white/30">Pilotaż referencyjny</p>
              <p className="mt-1 font-display text-lg font-semibold">4 placówki</p>
              <p className="text-[8px] text-white/35">2 SP + 2 LO · 40 sesji</p>
              <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[7px] font-semibold text-gold">DANE DEMONSTRACYJNE</p>
            </div>
          </div>
        </div>

        <div className="grid gap-px border-b border-white/10 bg-white/10 sm:grid-cols-4">
          {[
            { value: formatNumber(metrics.correct), label: 'skonstruowanych równań' },
            { value: `${formatPercent(metrics.baselineOrder)} → ${formatPercent(metrics.orderCorrectness)}`, label: 'poprawność kolejności' },
            { value: `${formatSeconds(metrics.baselineTime)} → ${formatSeconds(metrics.avgTime)}`, label: 'średni czas ruchu' },
            { value: `${formatPercent(metrics.baselineReversed)} → ${formatPercent(metrics.reversedShare)}`, label: 'równania odwrócone' },
          ].map((item) => (
            <div key={item.label} className="bg-navy p-4 sm:p-5">
              <p className="font-display text-xl font-semibold leading-none">{item.value}</p>
              <p className="mt-1.5 text-[8px] uppercase tracking-[0.06em] text-white/35">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-[1.1fr_0.9fr] sm:p-9">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-cyan/70">Co pokazują dane demo</p>
            <div className="mt-3 space-y-2.5">
              {[
                'Uczniowie konstruują równania samodzielnie, zamiast wybierać gotowe odpowiedzi.',
                'Panel nauczyciela zbiera próby, strukturę błędów i czas ruchu bez dodatkowych arkuszy.',
                'Krótkie sesje 10–15 minut wpisują się w lekcję bez zabierania całego materiału.',
                'Dane są agregowane; uczniowie nie potrzebują kont ani danych osobowych.',
              ].map((item) => (
                <p key={item} className="flex items-start gap-2 text-[10px] leading-5 text-white/50">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-teal-400" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3">
              <p className="text-[9px] font-semibold text-white/70">Czego nie twierdzimy</p>
              <p className="mt-1 text-[8px] leading-4 text-white/35">
                To nie jest badanie skuteczności. Przedstawione wskaźniki są demonstracyjne. Nie zawierają
                cytatów nauczycieli ani rekomendacji, których nie zweryfikowano.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/30">Pilotaż 2027</p>
              <ul className="mt-2 space-y-1.5 text-[9px] text-white/50">
                <li className="flex justify-between gap-2"><span>Szkoły</span><span className="font-semibold text-white/75">2 SP + 2 LO</span></li>
                <li className="flex justify-between gap-2"><span>Czas</span><span className="font-semibold text-white/75">7–14 dni</span></li>
                <li className="flex justify-between gap-2"><span>Lekcja pokazowa</span><span className="font-semibold text-white/75">45 min</span></li>
                <li className="flex justify-between gap-2"><span>Koszt szkoły</span><span className="font-semibold text-white/75">0 zł</span></li>
              </ul>
            </div>
            <div className="rounded-lg border border-cyan/20 bg-cyan/[0.06] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-cyan/70">Następny krok</p>
              <p className="mt-1.5 text-[10px] leading-5 text-white/55">
                Rozmowa o pilocie w placówce, dostęp demonstracyjny i wspólne określenie zakresu ewaluacji.
              </p>
              <p className="mt-3 text-[9px] font-semibold text-cyan">kontakt@numerabble.edu.pl</p>
              <p className="text-[9px] text-white/40">Tel. 512 373 711</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-3 text-[7px] leading-3 text-white/25 sm:px-9">
          <span>NUMERABBLE EDU · prototyp inwestorski · 2027</span>
          <span>Wskaźniki demo nie stanowią dowodu skuteczności dydaktycznej. Wymagają niezależnej ewaluacji.</span>
        </div>
      </div>
    </div>
  )
}