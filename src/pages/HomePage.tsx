import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  LineChart,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Users,
} from 'lucide-react'
import { GameBoard } from '../components/game/GameBoard'
import { GamePanel } from '../components/game/GamePanel'
import { ModeSelector } from '../components/game/ModeSelector'
import { Badge, buttonVariants } from '../components/ui'
import { demoClasses, demoSessions } from '../data/demo'
import { formatNumber } from '../lib/utils'

const heroPills = [
  'Liczenie w pamięci',
  'Logiczne myślenie',
  'Trening matematyczny',
  'Program pilotażowy dla szkół',
]

const pilotBenefits = [
  { icon: Timer, title: '7–14 dni bezpłatnego dostępu', description: 'Bez zobowiązań i opłat. Zakres dopasowany do kalendarza szkoły.' },
  { icon: ClipboardCheck, title: 'Gotowe scenariusze zajęć', description: 'Lekcja pokazowa 45 min, rozgrzewki 10–15 min i mini-turniej.' },
  { icon: Brain, title: 'Treningi matematyczne', description: 'Krótkie sesje skoncentrowane na liczbie, działaniu i strategii.' },
  { icon: Trophy, title: 'Mini-turniej klasowy', description: 'Element rywalizacji bez presji indywidualnych rankingów.' },
  { icon: BarChart3, title: 'Zbiorczy raport postępów', description: 'Dane o próbach, błędach i czasie konstrukcji równań.' },
  { icon: ShieldCheck, title: 'Zaświadczenie i certyfikat', description: 'Dokument dla nauczyciela-koordynatora oraz placówki.' },
]

const metrics = [
  { value: '4 850', label: 'skonstruowanych równań', detail: 'w danych demonstracyjnych' },
  { value: '64 → 89%', label: 'poprawność kolejności działań', detail: 'start → finał' },
  { value: '98 → 54 s', label: 'średni czas konstrukcji', detail: 'start → finał' },
  { value: '4 / 4', label: 'placówki z pełnym cyklem', detail: 'SP-01, SP-02, LO-01, LO-02' },
]

export function HomePage() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 surface-grid opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-primary/10 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-teal/5 blur-[90px]"
          aria-hidden="true"
        />

        <div className="container-page relative pb-12 pt-7 sm:pt-8 lg:pb-16">
          <div className="flex items-center gap-3">
            <Badge variant="dark" className="border-cyan/25 bg-cyan/[0.08] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              Program pilotażowy 2027
            </Badge>
            <span className="hidden text-[11px] text-white/30 sm:inline">
              Prototyp portalu dla szkół podstawowych i liceów
            </span>
          </div>

          <div className="mt-4 max-w-4xl">
            <h1 className="font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[44px] lg:text-[52px]">
              Matematyka zamieniona
              <br className="hidden sm:block" /> w <span className="text-gradient">grę strategiczną.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 sm:text-[15px] sm:leading-7">
              Układaj równania, rozwijaj intuicję liczbową i odkrywaj matematykę poprzez strategiczną
              rozgrywkę. Zobacz produkt w działaniu — bez rejestracji i bez danych osobowych.
            </p>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2">
            {heroPills.map((pill) => (
              <span key={pill} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/45">
                <CheckCircle2 className="h-3 w-3 text-teal-400/70" />
                {pill}
              </span>
            ))}
          </div>

          <div className="mt-5 grid items-start gap-5 lg:mt-5 lg:grid-cols-[minmax(0,1.72fr)_minmax(350px,0.88fr)]">
            <div className="min-w-0">
              <GameBoard />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[10px] text-white/35">
                  <Sparkles className="h-3 w-3 text-gold/70" />
                  Kafelki startowe tworzą poprawne równanie. Dopisz własne lub zbuduj nowe.
                </div>
                <Link
                  to="/gra"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan transition hover:text-cyan-300"
                >
                  Pełny widok rozgrywki
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
            <div className="min-w-0">
              <GamePanel />
            </div>
          </div>

          <div className="mt-8 scroll-mt-24" id="tryby">
            <ModeSelector />
          </div>

          <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="bg-navy px-4 py-4">
                <p className="font-display text-xl font-semibold tracking-tight text-white">{metric.value}</p>
                <p className="mt-0.5 text-[11px] font-medium text-white/55">{metric.label}</p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.08em] text-white/25">{metric.detail}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-right text-[9px] text-white/20">
            Dane demonstracyjne — nie stanowią rzeczywistych wyników pilotażu.
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-background py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.6fr]">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Wartość dydaktyczna</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Dlaczego NUMERABBLE EDU?
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Uczeń nie wybiera gotowej odpowiedzi. Samodzielnie buduje równanie, testuje hipotezy i uczy
                się na błędach — w tempie, które pozwala myśleć.
              </p>
              <p className="mt-4 rounded-lg border border-border bg-muted/50 p-3 text-[11px] leading-5 text-muted-foreground">
                Wymienione korzyści to cele dydaktyczne projektu. Nie są potwierdzonymi naukowo rezultatami
                działania platformy.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: LayoutGrid,
                  title: 'Aktywna matematyka',
                  description: 'Samodzielne konstruowanie równań zamiast biernego wybierania odpowiedzi.',
                  tag: 'konstrukcja',
                },
                {
                  icon: Brain,
                  title: 'Liczenie w pamięci',
                  description: 'Trening bez kalkulatora i brudnopisu. Uczeń ćwiczy biegłość rachunkową.',
                  tag: 'number sense',
                },
                {
                  icon: Target,
                  title: 'Myślenie strategiczne',
                  description: 'Planowanie ruchów, oszczędzanie kafelków i wykorzystywanie pól premiowych.',
                  tag: 'strategia',
                },
                {
                  icon: LineChart,
                  title: 'Mierzalne postępy',
                  description: 'Nauczyciel widzi trendy, strukturę błędów i czas konstrukcji poprawnych równań.',
                  tag: 'telemetria',
                },
              ].map((item, index) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="group rounded-xl border border-border bg-card p-5 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-elevated"
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground/50">0{index + 1}</span>
                    </div>
                    <h3 className="mt-4 font-display text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.description}</p>
                    <span className="mt-3 inline-flex rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
                      {item.tag}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-muted/30 py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Prosty start</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">Jak to działa?</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Trzy kroki od pierwszego wejścia do wniosków dla nauczyciela. Bez instalacji i bez kont uczniów.
            </p>
          </div>
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-border md:block" aria-hidden="true" />
            {[
              {
                icon: KeyRound,
                step: '01',
                title: 'Wybierz lub dołącz do sesji',
                description: 'Nauczyciel tworzy klasę i sesję, a uczniowie dołączają kodem. Bez imion i adresów e-mail.',
                link: { to: '/dolacz', label: 'Dołącz kodem' },
              },
              {
                icon: LayoutGrid,
                step: '02',
                title: 'Układaj równania na planszy',
                description: 'Wybieraj cyfry i operatory, buduj działania w układzie krzyżówkowym i zatwierdzaj ruch.',
                link: { to: '/gra', label: 'Otwórz planszę' },
              },
              {
                icon: BarChart3,
                step: '03',
                title: 'Analizuj postępy',
                description: 'Telemetria pokazuje poprawność, czas ruchu i błędy. Nauczyciel dostaje konkretne wnioski.',
                link: { to: '/panel', label: 'Panel nauczyciela' },
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.step} className="relative rounded-xl border border-border bg-card p-6 shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-2xl font-bold text-border">{item.step}</span>
                  </div>
                  <h3 className="mt-5 font-display text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">{item.description}</p>
                  <Link
                    to={item.link.to}
                    className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                  >
                    {item.link.label}
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary via-cyan to-teal" aria-hidden="true" />
            <div className="grid gap-10 p-6 sm:p-9 lg:grid-cols-[0.95fr_1.05fr] lg:p-10">
              <div>
                <Badge variant="teal">Bezpłatny pilotaż · 2 SP + 2 LO</Badge>
                <h2 className="mt-4 font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                  NUMERABBLE EDU
                  <br />w Twojej szkole
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                  Pierwszy program pilotażowy skierowany do szkół podstawowych i liceów. Krótki cykl,
                  gotowe materiały i zbiorczy raport — bez dodatkowej biurokracji dla nauczyciela.
                </p>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {pilotBenefits.map((benefit) => {
                    const Icon = benefit.icon
                    return (
                      <div key={benefit.title} className="rounded-lg border border-border bg-background/70 p-3">
                        <div className="flex items-start gap-2.5">
                          <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                          <div>
                            <p className="text-[11px] font-semibold leading-4">{benefit.title}</p>
                            <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{benefit.description}</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <Link to="/dla-szkol#zgloszenie" className={buttonVariants({ size: 'lg' })}>
                    Zgłoś szkołę do pilotażu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/panel" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                    Zobacz panel nauczyciela
                  </Link>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-teal-600" />
                  Zgłoszenie w prototypie nie jest wysyłane na serwer.
                </p>
              </div>

              <DashboardPreview />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-navy py-14 text-white">
        <div className="container-page grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan/70">Gotowy na następny krok?</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Sprawdź, jak matematyka staje się działaniem.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/45">
              Otwórz demonstracyjny panel nauczyciela, utwórz klasę i sesję albo dołącz do rozgrywki kodem
              klasy. Wszystkie dane w prototypie są przykładowe.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 lg:justify-end">
            <Link
              to="/logowanie?next=/panel"
              className={buttonVariants({ variant: 'gold', size: 'lg' })}
            >
              <GraduationCap className="h-4 w-4" />
              Otwórz demo panelu
            </Link>
            <Link to="/dolacz" className={buttonVariants({ variant: 'outline-light', size: 'lg' })}>
              <Users className="h-4 w-4" />
              Dołącz do sesji
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function DashboardPreview() {
  const metrics = demoClasses.length
    ? { correct: demoSessions.reduce((sum, session) => sum + session.correct, 0) }
    : { correct: 0 }
  const demoCount = demoClasses.reduce((sum, item) => sum + item.size, 0)

  return (
    <div className="relative">
      <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-primary/10 via-cyan/5 to-transparent blur-xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-xl border border-border bg-background shadow-elevated">
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-red-300" />
            <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-teal/60" />
          </div>
          <span className="text-[9px] font-medium text-muted-foreground">panel.numerabble.edu.pl / przegląd</span>
          <Badge variant="neutral" className="text-[8px]">demo</Badge>
        </div>
        <div className="bg-background p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Przegląd klasy</p>
              <p className="mt-0.5 font-display text-sm font-semibold">6A · Szkoła Podstawowa nr 1</p>
            </div>
            <span className="rounded-md border border-border bg-card px-2 py-1 text-[8px] font-medium text-muted-foreground">
              cały pilotaż
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: 'Równania', value: formatNumber(metrics.correct), trend: '4 850 w programie' },
              { label: 'Kolejność', value: '89%', trend: '+25 pp' },
              { label: 'Czas ruchu', value: '54 s', trend: '−45%' },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-border bg-card p-2.5">
                <p className="text-[8px] uppercase tracking-[0.08em] text-muted-foreground">{item.label}</p>
                <p className="mt-1 font-display text-lg font-semibold leading-none">{item.value}</p>
                <p className="mt-1 text-[8px] text-teal-600 dark:text-teal-400">{item.trend}</p>
              </div>
            ))}
          </div>

          <div className="mt-2.5 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold">Poprawność w sesjach</p>
              <span className="text-[8px] text-muted-foreground">64% → 89%</span>
            </div>
            <div className="mt-3 flex h-24 items-end gap-2">
              {[64, 71.5, 78, 84.5, 89].map((value, index) => (
                <div key={index} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex h-20 w-full items-end rounded-sm bg-muted/60">
                    <div
                      className="w-full rounded-sm bg-gradient-to-t from-primary to-cyan"
                      style={{ height: `${value}%` }}
                    />
                  </div>
                  <span className="text-[7px] text-muted-foreground">S{index + 1}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-border bg-card p-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-gold/15 text-gold-600">
                <Users className="h-3 w-3" />
              </span>
              <div>
                <p className="text-[8px] font-semibold">4 placówki · {demoCount} stanowisk</p>
                <p className="text-[7px] text-muted-foreground">Ukończony cykl demonstracyjny</p>
              </div>
            </div>
            <span className="text-[8px] font-semibold text-teal-600">4/4</span>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border bg-card px-4 py-2">
          <span className="flex items-center gap-1 text-[8px] text-muted-foreground">
            <ShieldCheck className="h-2.5 w-2.5" />
            Dane demonstracyjne, bez danych uczniów
          </span>
          <Link to="/panel" className="inline-flex items-center gap-0.5 text-[8px] font-semibold text-primary">
            Otwórz panel
            <ArrowRight className="h-2.5 w-2.5" />
          </Link>
        </div>
      </div>
      <div className="mt-2 text-center text-[9px] text-muted-foreground">
        Podgląd rzeczywistego układu dashboardu. Dane przykładowe.
      </div>
    </div>
  )
}