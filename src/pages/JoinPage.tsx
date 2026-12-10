import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  GraduationCap,
  Info,
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  XCircle,
} from 'lucide-react'
import { Badge, Button, buttonVariants, Card, Field, Input } from '../components/ui'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import type { JoinContext } from '../types'

type JoinResult = {
  context: JoinContext
  kind: 'session' | 'class'
  sessionDate?: string
}

export function JoinPage() {
  const { classes, sessions, setJoinContext } = useData()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [params] = useSearchParams()
  const [code, setCode] = useState(() => (params.get('code') ?? '').toUpperCase())
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<JoinResult | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fromQuery = params.get('code')
    if (fromQuery) setCode(fromQuery.toUpperCase())
  }, [params])

  const activeSessions = sessions.filter((session) => session.status === 'active')
  const sampleCodes = [
    ...activeSessions.slice(0, 1).map((session) => session.joinCode),
    ...(classes[0] ? [classes[0].code] : []),
    ...(classes[1] ? [classes[1].code] : []),
  ].filter((value, index, array) => array.indexOf(value) === index)

  const normalize = (value: string) => value.trim().toUpperCase().replace(/\s+/g, '')

  const handleJoin = async () => {
    const normalized = normalize(code)
    if (!normalized) {
      setError('Wpisz kod klasy lub sesji otrzymany od nauczyciela.')
      return
    }
    setLoading(true)
    setError(null)
    await new Promise((resolve) => window.setTimeout(resolve, 350))

    const session = sessions.find((item) => normalize(item.joinCode) === normalized)
    if (session) {
      if (session.status === 'completed') {
        setError('Ta sesja została zakończona. Poproś nauczyciela o nowy kod lub użyj kodu klasy do wolnego treningu.')
        setLoading(false)
        return
      }
      if (session.status === 'planned') {
        setError('Ta sesja nie została jeszcze rozpoczęta. Poczekaj na nauczyciela lub poproś o aktywny kod.')
        setLoading(false)
        return
      }
      const classroom = classes.find((item) => item.id === session.classId)
      if (!classroom) {
        setError('Nie znaleziono klasy powiązanej z sesją. Skontaktuj się z nauczycielem.')
        setLoading(false)
        return
      }
      const stationId = `ST-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`
      setResult({
        kind: 'session',
        sessionDate: session.date,
        context: {
          schoolId: session.schoolId,
          classId: session.classId,
          className: classroom.name,
          classCode: classroom.code,
          sessionId: session.id,
          sessionName: session.name,
          stationId,
          joinedAt: new Date().toISOString(),
        },
      })
      setLoading(false)
      return
    }

    const classroom = classes.find((item) => normalize(item.code) === normalized)
    if (classroom) {
      const stationId = `ST-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`
      setResult({
        kind: 'class',
        context: {
          schoolId: classroom.schoolId,
          classId: classroom.id,
          className: classroom.name,
          classCode: classroom.code,
          sessionId: `free-${classroom.id}`,
          sessionName: 'Trening klasowy (wolna gra)',
          stationId,
          joinedAt: new Date().toISOString(),
        },
      })
      setLoading(false)
      return
    }

    setError('Nie znaleziono sesji o tym kodzie. Sprawdź wielkość liter i myślniki lub poproś nauczyciela o nowy kod.')
    setLoading(false)
  }

  const enterGame = () => {
    if (!result) return
    setJoinContext(result.context)
    toast({
      title: 'Dołączono do rozgrywki',
      description: `${result.context.className} · ${result.context.sessionName} · ${result.context.stationId}`,
      variant: 'success',
    })
    navigate('/gra')
  }

  return (
    <div className="bg-background">
      <div className="border-b border-border bg-card">
        <div className="container-page flex h-14 items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            Strona główna
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <ShieldCheck className="h-3 w-3 text-teal-600" />
            Dołączanie bez konta ucznia
          </span>
        </div>
      </div>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr] lg:items-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <Badge variant="default">
              <KeyRound className="h-3 w-3" />
              Sesja szkolna
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">Dołącz do sesji</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
              Wpisz kod otrzymany od nauczyciela. Nie musisz podawać imienia, nazwiska ani adresu e-mail.
              Identyfikator stanowiska zostanie nadany automatycznie.
            </p>

            {!result ? (
              <div className="mt-6">
                <Field
                  label="Kod klasy lub sesji"
                  htmlFor="join-code"
                  hint="Przykład: NUM-6A-2027 lub S-9K3M. Wielkość liter nie ma znaczenia."
                  error={error ?? undefined}
                >
                  <Input
                    id="join-code"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value.toUpperCase())
                      setError(null)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        void handleJoin()
                      }
                    }}
                    placeholder="NUM-6A-2027"
                    autoComplete="off"
                    className="h-12 font-mono text-base font-semibold tracking-[0.12em]"
                    aria-invalid={Boolean(error)}
                    aria-describedby="join-hint"
                  />
                </Field>
                <p id="join-hint" className="mt-1 text-[10px] text-muted-foreground">
                  Kod jest ważny tylko dla wskazanej sesji lub klasy. Nie udostępniaj go poza klasą.
                </p>

                <Button size="lg" className="mt-5 w-full" onClick={() => void handleJoin()} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  {loading ? 'Sprawdzam kod…' : 'Dołącz do rozgrywki'}
                </Button>

                {error ? (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300" role="alert">
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {error}
                  </div>
                ) : null}

                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Kody demonstracyjne
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sampleCodes.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => { setCode(sample); setError(null) }}
                        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[10px] font-medium text-foreground transition hover:border-primary-200 hover:bg-muted/40"
                      >
                        {sample}
                        <Copy className="h-2.5 w-2.5 text-muted-foreground" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[9px] leading-4 text-muted-foreground">
                    Kody pochodzą z danych demonstratora. Po rozpoczęciu nowej sesji w panelu pojawi się
                    jej własny kod.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="flex items-start gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-900/20">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-300" />
                  <div>
                    <p className="text-[12px] font-semibold text-teal-800 dark:text-teal-200">
                      {result.kind === 'session' ? 'Kod sesji poprawny' : 'Kod klasy poprawny'}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-teal-700/80 dark:text-teal-200/70">
                      {result.kind === 'session'
                        ? 'Dołączasz do aktywnej sesji. Twoje ruchy będą zapisywane w telemetrii klasy.'
                        : 'Sesja nie jest aktywna, więc otwieramy wolny trening klasowy. Nauczyciel nie zobaczy tych ruchów w konkretnej sesji.'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <JoinDetail label="Klasa" value={result.context.className} />
                  <JoinDetail label="Kod klasy" value={result.context.classCode} />
                  <JoinDetail label="Sesja" value={result.context.sessionName} />
                  <JoinDetail label="Stanowisko" value={result.context.stationId} />
                </div>
                {result.sessionDate ? (
                  <p className="mt-2 text-[9px] text-muted-foreground">
                    Sesja z {new Date(result.sessionDate).toLocaleDateString('pl-PL')} · dane demonstracyjne.
                  </p>
                ) : null}

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Button size="lg" className="flex-1" onClick={enterGame}>
                    Wejdź do gry
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setResult(null)
                      setCode('')
                    }}
                  >
                    Zmień kod
                  </Button>
                </div>

                <p className="mt-3 flex items-start gap-2 text-[9px] leading-4 text-muted-foreground">
                  <Info className="mt-0.5 h-3 w-3 shrink-0" />
                  Stanowisko jest tymczasowe. Nie podawaj danych osobowych. Po zakończeniu sesji dane
                  pozostają w demonstratorze lokalnie.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-navy p-5 text-white">
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan/70">
                <Sparkles className="h-3 w-3" />
                Jak to działa?
              </p>
              <ol className="mt-4 space-y-3">
                {[
                  'Nauczyciel tworzy klasę i sesję w panelu.',
                  'Otrzymujesz kod sesji lub kod klasy.',
                  'Wpisujesz kod — bez zakładania konta.',
                  'Budujesz równania na planszy. Ruchy trafiają do telemetrii.',
                ].map((step, index) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] font-mono text-[8px] text-cyan">
                      {index + 1}
                    </span>
                    <p className="text-[11px] leading-5 text-white/50">{step}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-4 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between text-[9px] text-white/25">
                  <span className="inline-flex items-center gap-1"><Users className="h-2.5 w-2.5" /> bez czatu</span>
                  <span className="inline-flex items-center gap-1"><LockKeyhole className="h-2.5 w-2.5" /> bez danych uczniów</span>
                </div>
              </div>
            </div>

            <Card className="p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                <GraduationCap className="h-3.5 w-3.5 text-primary" />
                Jesteś nauczycielem?
              </p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                Wygeneruj kod w panelu, rozpocznij sesję i pokaż uczniom ekran dołączania.
              </p>
              <Link to="/panel/sesje" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-2.5 w-full' })}>
                Przejdź do sesji
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            <Card className="p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                <UserRound className="h-3.5 w-3.5 text-primary" />
                Chcesz tylko zobaczyć grę?
              </p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                Otwórz planszę demonstracyjną bez kodu. Ruchy zapiszą się w lokalnej telemetrii.
              </p>
              <Link to="/gra" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'mt-2 w-full' })}>
                Otwórz planszę demo
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function JoinDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-3">
      <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-[11px] font-semibold">{value}</p>
    </div>
  )
}