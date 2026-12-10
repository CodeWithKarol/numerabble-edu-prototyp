import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  GraduationCap,
  Info,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react'
import { BrandLogo, BrandMark } from '../components/layout/BrandLogo'
import { ThemeToggle } from '../components/layout/ThemeToggle'
import { Badge, Button, Field, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useData } from '../context/DataContext'

const schema = z.object({
  email: z.string().trim().email('Podaj poprawny adres e-mail.'),
  password: z.string().min(6, 'Hasło demonstracyjne musi mieć min. 6 znaków.'),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { loginAs } = useAuth()
  const { toast } = useToast()
  const { classes } = useData()
  const [loading, setLoading] = useState(false)
  const [showPasswordInfo, setShowPasswordInfo] = useState(false)
  const requestedNext = params.get('next')
  const next = requestedNext && requestedNext.startsWith('/') ? requestedNext : '/panel'
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      email: 'anna.kowalska@demo.numerabble.edu.pl',
      password: 'demo2027',
    },
  })

  const enterAs = (role: 'teacher' | 'student' | 'guest') => {
    loginAs(role)
    if (role === 'teacher') {
      toast({
        title: 'Tryb demonstracyjny nauczyciela',
        description: 'Otwierasz panel z przykładowymi danymi pilotażu. Bez rejestracji.',
        variant: 'success',
      })
      navigate(next)
    } else if (role === 'student') {
      toast({
        title: 'Uczeń demonstracyjnynstracyjny',
        description: 'Otwierasz planszę w kontekście klasy demo. Bez danych osobowych.',
        variant: 'info',
      })
      navigate('/gra')
    } else {
      toast({ title: 'Tryb gościa', description: 'Możesz przeglądać portal i grać bez zapisu.', variant: 'info' })
      navigate('/')
    }
  }

  const onSubmit = async () => {
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 550))
    setLoading(false)
    loginAs('teacher')
    toast({
      title: 'Zalogowano w trybie demo',
      description: 'To logowanie demonstracyjne — hasło nie jest weryfikowane przez serwer.',
      variant: 'success',
    })
    navigate(next)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 surface-grid opacity-60" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-32 top-1/4 h-[420px] w-[420px] rounded-full bg-primary/15 blur-[100px]" aria-hidden="true" />
          <div className="relative flex flex-1 flex-col p-10 xl:p-14">
            <BrandLogo tone="light" showPilot />
            <div className="my-auto max-w-xl py-14">
              <Badge variant="dark" className="border-cyan/25 bg-cyan/[0.08] text-cyan">
                <Sparkles className="h-3 w-3" />
                Tryb prezentacyjny
              </Badge>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.03em] xl:text-5xl">
                Panel, który zamienia rozgrywkę w <span className="text-gradient">wnioski.</span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-6 text-white/50">
                Klasy, sesje, telemetria i raporty — bez konfiguracji zewnętrznych usług. Dane są
                demonstracyjne, więc możesz swobodnie klikać i testować cały przepływ.
              </p>

              <div className="mt-8 grid max-w-lg grid-cols-3 gap-2.5">
                {[
                  { value: '89%', label: 'kolejność działań' },
                  { value: '54 s', label: 'średni czas ruchu' },
                  { value: '42%', label: 'równania odwrócone' },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
                    <p className="font-display text-xl font-semibold">{item.value}</p>
                    <p className="mt-1 text-[8px] uppercase leading-3 tracking-[0.06em] text-white/30">{item.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[8px] text-white/20">Dane demonstracyjne · start → finał pilotażu</p>

              <div className="mt-8 space-y-2.5">
                {[
                  'Pełny dostęp do dashboardu, klas, sesji i telemetrii',
                  'Plansza z zapisem zdarzeń do bieżącej rozgrywki',
                  'Eksport CSV, raport do druku i one-pager',
                  'Przełącznik danych przykładowych i bieżących',
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-[11px] leading-5 text-white/45">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400/70" />
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[9px] text-white/25">
              <span>NUMERABBLE EDU · Program pilotażowy 2027</span>
              <span>Prototyp demonstracyjny</span>
            </div>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col">
          <div className="flex items-center justify-between p-5 sm:p-7">
            <div className="lg:hidden">
              <BrandLogo tone="dark" />
            </div>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[11px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Strona główna
              </Link>
              <ThemeToggle />
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
            <div className="w-full max-w-md">
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Logowanie</p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">Wejdź do portalu</h2>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Wybierz rolę demonstracyjną lub zaloguj się na konto przykładowe. Rejestracja nie jest
                  wymagana.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
                <button
                  type="button"
                  onClick={() => enterAs('teacher')}
                  className="group flex w-full items-center gap-3 rounded-lg bg-primary p-4 text-left text-white shadow-sm transition hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold">Otwórz demo panelu nauczyciela</span>
                    <span className="mt-0.5 block text-[10px] text-white/60">Pełny dashboard, klasy, sesje i telemetria</span>
                  </span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </button>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => enterAs('student')}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-left transition hover:border-primary-200 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                  >
                    <UserRound className="h-3.5 w-3.5 text-primary" />
                    <span>
                      <span className="block text-[10px] font-semibold">Uczeń demonstracyjny</span>
                      <span className="block text-[9px] text-muted-foreground">Plansza i sesja</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => enterAs('guest')}
                    className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-left transition hover:border-primary-200 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                  >
                    <Eye className="h-3.5 w-3.5 text-primary" />
                    <span>
                      <span className="block text-[10px] font-semibold">Gość</span>
                      <span className="block text-[9px] text-muted-foreground">Tylko przeglądanie</span>
                    </span>
                  </button>
                </div>

                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground">lub konto demo</span>
                  <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                  <div className="space-y-3">
                    <Field label="Służbowy e-mail" htmlFor="login-email" error={form.formState.errors.email?.message}>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="login-email"
                          type="email"
                          autoComplete="username"
                          className="pl-9"
                          {...form.register('email')}
                          aria-invalid={Boolean(form.formState.errors.email)}
                        />
                      </div>
                    </Field>
                    <Field label="Hasło" htmlFor="login-password" error={form.formState.errors.password?.message}>
                      <div className="relative">
                        <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          id="login-password"
                          type="password"
                          autoComplete="current-password"
                          className="pl-9"
                          {...form.register('password')}
                          aria-invalid={Boolean(form.formState.errors.password)}
                        />
                      </div>
                    </Field>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setShowPasswordInfo((value) => !value)}
                      className="text-[10px] font-medium text-primary hover:underline"
                    >
                      Nie pamiętasz hasła?
                    </button>
                    <span className="text-[9px] text-muted-foreground">konto: demo</span>
                  </div>
                  {showPasswordInfo ? (
                    <p className="mt-2 rounded-lg border border-border bg-muted/40 p-2.5 text-[10px] leading-4 text-muted-foreground">
                      W prototypie nie ma resetu hasła. Użyj przycisku „Otwórz demo panelu nauczyciela” —
                      dostęp jest natychmiastowy i nie wymaga danych osobowych.
                    </p>
                  ) : null}
                  <Button type="submit" size="lg" className="mt-4 w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
                    {loading ? 'Logowanie…' : 'Zaloguj się (demo)'}
                  </Button>
                </form>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold-50/50 p-3 text-[10px] leading-4 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                Logowanie demonstracyjne: dane nie są wysyłane, hasło nie jest weryfikowane, a sesja nie
                zapewnia bezpieczeństwa produkcyjnego.
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-teal-600" />
                  Bez danych uczniów
                </span>
                <Link to="/dla-szkol#zgloszenie" className="font-semibold text-primary hover:underline">
                  Nie masz konta? Zgłoś szkołę
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-center gap-4 text-[9px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-2.5 w-2.5" />
                  {classes.length} klas demo
                </span>
                <span className="inline-flex items-center gap-1">
                  <BarChart3 className="h-2.5 w-2.5" />
                  dane przykładowe
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-border p-4 text-center lg:hidden">
            <div className="flex items-center justify-center gap-2">
              <BrandMark className="h-5 w-5" />
              <span className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                Numerabble EDU · prototyp
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}