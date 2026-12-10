import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Copy,
  GraduationCap,
  Loader2,
  Play,
  Plus,
  Radio,
  Search,
  Square,
  Timer,
  Trophy,
  Users,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  Input,
  Select,
  buttonVariants,
} from '../../components/ui'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import type { GameMode, LearningGoal, SessionType } from '../../types'
import { copyToClipboard, formatDateTime, formatNumber, formatPercent, formatSeconds } from '../../lib/utils'

const sessionTypes: SessionType[] = [
  'Lekcja pokazowa',
  'Rozgrzewka matematyczna',
  'Trening indywidualny',
  'Trening w parach',
  'Mini-turniej',
  'Sesja pomiarowa',
  'Sesja finałowa',
]

const goals: LearningGoal[] = [
  'Tabliczka mnożenia',
  'Dzielenie bez reszty',
  'Kolejność działań',
  'Równania odwrócone',
  'Liczenie w pamięci',
  'Strategia i optymalizacja ruchów',
]

const modes: GameMode[] = ['Trening indywidualny', 'Gra z komputerem', 'Gra w parze', 'Sesja szkolna']

const schema = z.object({
  name: z.string().trim().min(3, 'Podaj nazwę sesji (min. 3 znaki).'),
  classId: z.string().min(1, 'Wybierz klasę.'),
  date: z.string().min(1, 'Wybierz datę i godzinę.').refine((value) => !Number.isNaN(new Date(value).getTime()), 'Podaj poprawną datę.'),
  type: z.enum(sessionTypes as [SessionType, ...SessionType[]]),
  durationMinutes: z.number({ message: 'Podaj czas trwania w minutach.' }).min(5, 'Minimum 5 minut.').max(120, 'Maksymalnie 120 minut.'),
  mode: z.enum(modes as [GameMode, ...GameMode[]]),
  timeLimit: z.enum(['none', '180']),
  goal: z.enum(goals as [LearningGoal, ...LearningGoal[]]),
})

type FormValues = z.infer<typeof schema>

function localDateTimeValue(date: Date) {
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16)
}

export function SessionsPage() {
  const { sessions, classes, addSession, startSession, endSession, liveEvents, getClass, getSchool } = useData()
  const { toast } = useToast()
  const [params, setParams] = useSearchParams()
  const [createOpen, setCreateOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [classFilter, setClassFilter] = useState(params.get('class') ?? 'all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [ending, setEnding] = useState<string | null>(null)
  const activeClasses = classes.filter((classroom) => !classroom.archived)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      name: 'Trening — kolejność działań',
      classId: activeClasses[0]?.id ?? '',
      date: localDateTimeValue(new Date(Date.now() + 15 * 60000)),
      type: 'Trening indywidualny',
      durationMinutes: 15,
      mode: 'Sesja szkolna',
      timeLimit: 'none',
      goal: 'Kolejność działań',
    },
  })

  useEffect(() => {
    if (params.get('create') === '1') {
      setCreateOpen(true)
    }
    if (params.get('class')) {
      setClassFilter(params.get('class') ?? 'all')
      form.setValue('classId', params.get('class') ?? activeClasses[0]?.id ?? '')
    }
  }, [activeClasses, form, params])

  const openCreate = () => {
    const classId = classFilter !== 'all' ? classFilter : activeClasses[0]?.id ?? ''
    form.reset({
      name: 'Trening — kolejność działań',
      classId,
      date: localDateTimeValue(new Date(Date.now() + 15 * 60000)),
      type: 'Trening indywidualny',
      durationMinutes: 15,
      mode: 'Sesja szkolna',
      timeLimit: 'none',
      goal: 'Kolejność działań',
    })
    setCreateOpen(true)
  }

  const closeCreate = () => {
    setCreateOpen(false)
    if (params.get('create')) {
      params.delete('create')
      setParams(params, { replace: true })
    }
  }

  const sorted = useMemo(() => {
    const priority = { active: 0, planned: 1, completed: 2 }
    return sessions
      .filter((session) => classFilter === 'all' || session.classId === classFilter)
      .filter((session) => statusFilter === 'all' || session.status === statusFilter)
      .filter((session) => typeFilter === 'all' || session.type === typeFilter)
      .filter((session) => {
        const needle = query.trim().toLowerCase()
        if (!needle) return true
        return (
          session.name.toLowerCase().includes(needle) ||
          session.joinCode.toLowerCase().includes(needle) ||
          (getClass(session.classId)?.name.toLowerCase().includes(needle) ?? false)
        )
      })
      .slice()
      .sort((a, b) => priority[a.status] - priority[b.status] || new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [classFilter, getClass, query, sessions, statusFilter, typeFilter])

  const counts = {
    all: sessions.length,
    active: sessions.filter((session) => session.status === 'active').length,
    planned: sessions.filter((session) => session.status === 'planned').length,
    completed: sessions.filter((session) => session.status === 'completed').length,
  }

  const onSubmit = (values: FormValues) => {
    const classroom = getClass(values.classId)
    if (!classroom) {
      toast({ title: 'Nie znaleziono klasy', description: 'Wybierz inną klasę.', variant: 'error' })
      return
    }
    const session = addSession({
      classId: values.classId,
      name: values.name,
      date: values.date,
      type: values.type,
      durationMinutes: values.durationMinutes,
      mode: values.mode,
      timeLimitSeconds: values.timeLimit === '180' ? 180 : null,
      goal: values.goal,
    })
    toast({
      title: 'Sesja utworzona',
      description: `${session.name} · ${classroom.name} · kod ${session.joinCode}`,
      variant: 'success',
    })
    setClassFilter(values.classId)
    closeCreate()
  }

  const handleStart = (id: string) => {
    const session = sessions.find((item) => item.id === id)
    startSession(id)
    toast({
      title: 'Sesja rozpoczęta',
      description: session
        ? `Kod dołączenia: ${session.joinCode}. Panel przełączył się na dane bieżącej rozgrywki.`
        : 'Sesja jest aktywna. Panel przełączył się na dane bieżące.',
      variant: 'success',
    })
  }

  const handleEnd = (id: string) => {
    const session = sessions.find((item) => item.id === id)
    setEnding(id)
    window.setTimeout(() => {
      endSession(id)
      setEnding(null)
      toast({
        title: 'Sesja zakończona',
        description: session
          ? `${session.name} — wyniki zapisane. Otwórz raport, aby zobaczyć podsumowanie.`
          : 'Wyniki sesji zostały zapisane.',
        variant: 'success',
      })
    }, 500)
  }

  const copyCode = async (code: string) => {
    const success = await copyToClipboard(code)
    toast({
      title: success ? 'Kod skopiowany' : 'Nie udało się skopiować',
      description: code,
      variant: success ? 'success' : 'error',
    })
  }

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Sesje treningowe</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Planuj i prowadź sesje</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Każda sesja ma własny kod dołączenia, status i podstawowe wyniki zbiorcze. Bez dodatkowej biurokracji.
          </p>
        </div>
        <Button onClick={openCreate} disabled={!activeClasses.length}>
          <Plus className="h-4 w-4" />
          Utwórz sesję
        </Button>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Wszystkie sesje', value: counts.all, icon: ClipboardList, tone: 'text-primary' },
          { label: 'Aktywne', value: counts.active, icon: Radio, tone: 'text-teal-600' },
          { label: 'Zaplanowane', value: counts.planned, icon: CalendarDays, tone: 'text-gold-600' },
          { label: 'Zakończone', value: counts.completed, icon: CheckCircle2, tone: 'text-muted-foreground' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{item.label}</p>
                <Icon className={`h-3.5 w-3.5 ${item.tone}`} />
              </div>
              <p className="mt-1.5 font-display text-2xl font-semibold leading-none">{item.value}</p>
            </Card>
          )
        })}
      </div>

      {!activeClasses.length ? (
        <EmptyState
          icon={Users}
          title="Najpierw dodaj klasę"
          description="Sesja musi być przypisana do klasy. Przejdź do „Moje klasy” i utwórz pierwszą grupę pilotażową."
          action={<Link to="/panel/klasy" className={buttonVariants({ size: 'sm' })}>Dodaj klasę</Link>}
          className="mt-4"
        />
      ) : null}

      <div className="mt-4 rounded-xl border border-border bg-card p-3 shadow-soft">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj sesji, klasy lub kodu…"
              className="h-8 pl-9 text-[10px]"
              aria-label="Szukaj sesji"
            />
          </div>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Klasa</span>
            <Select value={classFilter} onChange={(event) => setClassFilter(event.target.value)} className="h-8 min-w-[120px] text-[10px]" aria-label="Filtr klasy sesji">
              <option value="all">Wszystkie klasy</option>
              {activeClasses.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>{classroom.name} · {classroom.schoolId}</option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Status</span>
            <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-8 text-[10px]" aria-label="Filtr statusu">
              <option value="all">Wszystkie</option>
              <option value="active">Aktywne</option>
              <option value="planned">Zaplanowane</option>
              <option value="completed">Zakończone</option>
            </Select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">Rodzaj</span>
            <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-8 max-w-[190px] text-[10px]" aria-label="Filtr rodzaju sesji">
              <option value="all">Wszystkie rodzaje</option>
              {sessionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </Select>
          </label>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {sorted.length ? (
          sorted.map((session) => {
            const classroom = getClass(session.classId)
            const school = getSchool(session.schoolId)
            const liveCount = liveEvents.filter((event) => event.sessionId === session.id).length
            const orderRate = session.orderAttempts ? (session.orderCorrect / session.orderAttempts) * 100 : null
            return (
              <Card key={session.id} className="overflow-hidden">
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={session.status === 'active' ? 'teal' : session.status === 'completed' ? 'success' : 'neutral'}>
                        {session.status === 'active' ? (
                          <><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" /> aktywna</>
                        ) : session.status === 'completed' ? 'zakończona' : 'zaplanowana'}
                      </Badge>
                      <Badge variant="outline" className="text-[8px]">{session.type}</Badge>
                      {session.demo ? <span className="text-[8px] text-muted-foreground">demo</span> : <span className="text-[8px] font-semibold text-teal-600">twoja sesja</span>}
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold">{session.name}</h2>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {classroom?.name ?? 'Klasa'} · {school?.id} · {formatDateTime(session.date)} · {session.durationMinutes} min
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><GraduationCap className="h-2.5 w-2.5" /> {session.goal}</span>
                      <span className="inline-flex items-center gap-1"><Trophy className="h-2.5 w-2.5" /> {session.mode}</span>
                      <span className="inline-flex items-center gap-1"><Timer className="h-2.5 w-2.5" /> {session.timeLimitSeconds ? '3 min / ruch' : 'bez limitu'}</span>
                      <span className="inline-flex items-center gap-1"><Users className="h-2.5 w-2.5" /> {session.stations} stanowisk</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1.5">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.06em]">{session.joinCode}</span>
                      <button type="button" onClick={() => void copyCode(session.joinCode)} aria-label={`Kopiuj kod ${session.joinCode}`} className="text-muted-foreground hover:text-foreground">
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                    {session.status === 'planned' ? (
                      <Button size="sm" onClick={() => handleStart(session.id)}>
                        <Play className="h-3.5 w-3.5" />
                        Rozpocznij
                      </Button>
                    ) : null}
                    {session.status === 'active' ? (
                      <>
                        <Link to="/gra" className={buttonVariants({ size: 'sm' })}>
                          Otwórz planszę
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Button variant="danger" size="sm" onClick={() => handleEnd(session.id)} disabled={ending === session.id}>
                          {ending === session.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Square className="h-3 w-3" />}
                          Zakończ
                        </Button>
                      </>
                    ) : null}
                    {session.status === 'completed' ? (
                      <Link to={`/panel/raporty?session=${session.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                        Raport
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                    <Link to={`/panel/sesje?class=${session.classId}`} className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'text-[9px]' })}>
                      Sesje klasy
                    </Link>
                  </div>
                </div>

                {session.attempts > 0 ? (
                  <div className="grid grid-cols-2 divide-x divide-border border-t border-border bg-muted/20 sm:grid-cols-4">
                    <div className="px-4 py-2.5">
                      <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Próby</p>
                      <p className="mt-0.5 font-mono text-[12px] font-semibold">{formatNumber(session.attempts)}</p>
                    </div>
                    <div className="px-4 py-2.5">
                      <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Poprawne</p>
                      <p className="mt-0.5 font-mono text-[12px] font-semibold">{formatNumber(session.correct)}</p>
                    </div>
                    <div className="px-4 py-2.5">
                      <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Kolejność działań</p>
                      <p className="mt-0.5 font-mono text-[12px] font-semibold">{formatPercent(orderRate)}</p>
                    </div>
                    <div className="px-4 py-2.5">
                      <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Średni czas</p>
                      <p className="mt-0.5 font-mono text-[12px] font-semibold">{formatSeconds(session.avgTimeSeconds || null)}</p>
                    </div>
                  </div>
                ) : session.status === 'active' ? (
                  <div className="border-t border-border bg-teal-50/40 px-4 py-2.5 text-[9px] text-teal-700 dark:bg-teal-900/10 dark:text-teal-300">
                    Sesja jest aktywna. {liveCount ? `${liveCount} ${liveCount === 1 ? 'zdarzenie' : 'zdarzeń'} z demonstratora w tej sesji.` : 'Uczniowie mogą dołączyć kodem. Pierwsze zdarzenia pojawią się w telemetrii.'}
                  </div>
                ) : (
                  <div className="border-t border-border bg-muted/20 px-4 py-2.5 text-[9px] text-muted-foreground">
                    Sesja zaplanowana. Statystyki pojawią się po rozpoczęciu i pierwszych ruchach.
                  </div>
                )}
              </Card>
            )
          })
        ) : (
          <EmptyState
            icon={CalendarDays}
            title="Brak sesji dla wybranych filtrów"
            description="Zmień filtry lub utwórz nową sesję. Kod dołączenia wygeneruje się automatycznie."
            action={<Button onClick={openCreate}><Plus className="h-4 w-4" /> Utwórz sesję</Button>}
          />
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[9px] text-muted-foreground">
        <ClipboardList className="h-3 w-3" />
        {formatNumber(sessions.reduce((sum, session) => sum + session.attempts, 0))} prób we wszystkich sesjach ·
        dane demonstracyjne i bieżące · kody sesji są tymczasowe
      </p>

      <Dialog
        open={createOpen}
        onClose={closeCreate}
        title="Utwórz sesję treningową"
        description="Sesja otrzyma unikalny kod dołączenia. Możesz ją rozpocząć teraz lub w zaplanowanym terminie."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={closeCreate}>Anuluj</Button>
            <Button onClick={form.handleSubmit(onSubmit)}>
              <Plus className="h-3.5 w-3.5" />
              Utwórz sesję
            </Button>
          </>
        }
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field label="Nazwa sesji" htmlFor="ses-name" className="sm:col-span-2" error={form.formState.errors.name?.message}>
            <Input id="ses-name" placeholder="np. Rozgrzewka — dzielenie bez reszty" {...form.register('name')} aria-invalid={Boolean(form.formState.errors.name)} />
          </Field>
          <Field label="Klasa" htmlFor="ses-class" error={form.formState.errors.classId?.message}>
            <Select id="ses-class" {...form.register('classId')}>
              {activeClasses.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>{classroom.name} · {classroom.schoolId}</option>
              ))}
            </Select>
          </Field>
          <Field label="Data i godzina" htmlFor="ses-date" error={form.formState.errors.date?.message}>
            <Input id="ses-date" type="datetime-local" {...form.register('date')} />
          </Field>
          <Field label="Rodzaj zajęć" htmlFor="ses-type">
            <Select id="ses-type" {...form.register('type')}>
              {sessionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </Select>
          </Field>
          <Field label="Czas trwania (min)" htmlFor="ses-duration" error={form.formState.errors.durationMinutes?.message}>
            <Input id="ses-duration" type="number" min={5} max={120} {...form.register('durationMinutes', { valueAsNumber: true })} />
          </Field>
          <Field label="Tryb rozgrywki" htmlFor="ses-mode">
            <Select id="ses-mode" {...form.register('mode')}>
              {modes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
            </Select>
          </Field>
          <Field label="Limit czasu" htmlFor="ses-limit">
            <Select id="ses-limit" {...form.register('timeLimit')}>
              <option value="none">Bez limitu czasu</option>
              <option value="180">Turniej — 3 min na ruch</option>
            </Select>
          </Field>
          <Field label="Główny cel dydaktyczny" htmlFor="ses-goal" className="sm:col-span-2">
            <Select id="ses-goal" {...form.register('goal')}>
              {goals.map((goal) => <option key={goal} value={goal}>{goal}</option>)}
            </Select>
          </Field>
          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-[9px] leading-4 text-muted-foreground sm:col-span-2">
            <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            Kod dołączenia zostanie wygenerowany automatycznie. Uczniowie nie będą potrzebować konta ani adresu e-mail.
          </div>
        </form>
      </Dialog>
    </div>
  )
}