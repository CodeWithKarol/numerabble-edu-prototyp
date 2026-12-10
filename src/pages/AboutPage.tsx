import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Compass,
  Database,
  Eye,
  GraduationCap,
  Handshake,
  Info,
  Layers,
  LockKeyhole,
  Scale,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { Badge, buttonVariants, Card } from '../components/ui'

const goals = [
  { icon: Brain, title: 'Intuicja liczbowa', text: 'Wrażliwość na wielkość, skład liczby i relacje między liczbami.' },
  { icon: Target, title: 'Biegłość rachunkowa', text: 'Ćwiczenie liczenia w pamięci bez kalkulatora i brudnopisu.' },
  { icon: Layers, title: 'Kolejność działań', text: 'Praktyczne stosowanie hierarchii operatorów i wirtualnych nawiasów.' },
  { icon: Compass, title: 'Myślenie strategiczne', text: 'Planowanie ruchów, oszczędzanie kafelków i wybór pól premiowych.' },
  { icon: Scale, title: 'Relacyjna równość', text: 'Rozumienie znaku „=” jako relacji, a nie polecenia „oblicz wynik”.' },
  { icon: Sparkles, title: 'Samodzielność poznawcza', text: 'Testowanie hipotez, analiza błędu i poprawianie własnego rozumowania.' },
  { icon: GraduationCap, title: 'Kompetencje STEM', text: 'Łączenie matematyki z planowaniem, logiką i rozwiązywaniem problemów.' },
]

const principles = [
  {
    icon: Eye,
    title: 'Najpierw produkt, potem obietnice',
    text: 'Nie deklarujemy wyników dydaktycznych bez badania. Panel pokazuje dane z przebiegu sesji, a nie „dowód skuteczności”.',
  },
  {
    icon: Users,
    title: 'Nauczyciel ma mieć mniej pracy',
    text: 'Kody klas, gotowe scenariusze i zbiorczy raport zamiast ręcznego zestawiania danych i dodatkowej biurokracji.',
  },
  {
    icon: LockKeyhole,
    title: 'Minimalizacja danych',
    text: 'Bez obowiązkowych kont uczniów, bez imion i adresów e-mail. Identyfikacja przez kod klasy, sesji i stanowiska.',
  },
  {
    icon: Database,
    title: 'Telemetria zamiast domysłów',
    text: 'Zdarzenia mają strukturę i można je filtrować. W prototypie zapis jest lokalny, a warstwa gotowa do rozbudowy.',
  },
]

export function AboutPage() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border bg-navy text-white">
        <div className="absolute inset-0 surface-grid opacity-50" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-white/35">
            <Link to="/" className="hover:text-white">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/65">O projekcie</span>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <Badge variant="dark" className="border-gold/25 bg-gold/[0.08] text-gold">
                <Sparkles className="h-3 w-3" />
                Koncepcja edukacyjna
              </Badge>
              <h1 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Matematyka, którą uczeń buduje sam.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
                NUMERABBLE powstał wokół prostego przekonania: samodzielne konstruowanie działania uczy
                więcej niż wybieranie gotowej odpowiedzi. Portal EDU jest próbą przeniesienia tej mechaniki
                do szkoły — razem z narzędziami, które dają nauczycielowi realny wgląd w przebieg nauki.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/30">Założenia pilotażu</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  { value: '2 + 2', label: 'szkoły podstawowe i licea' },
                  { value: '7–14', label: 'dni pilotażu' },
                  { value: '45 min', label: 'lekcja pokazowa' },
                  { value: '10–15', label: 'minut na trening' },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="font-display text-xl font-semibold">{item.value}</p>
                    <p className="mt-0.5 text-[9px] leading-3.5 text-white/35">{item.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-white/10 pt-3 text-[9px] leading-4 text-white/25">
                Program pilotażowy 2027. Udział szkół jest bezpłatny.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_0.8fr]">
          <div className="space-y-14">
            <section>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Idea</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Od „jaka jest odpowiedź?” do „jak zbudować relację?”
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                W typowym zadaniu uczeń otrzymuje działanie i szuka wyniku. W NUMERABBLE ma cel, kafelki
                i ograniczenia — musi samodzielnie zbudować poprawną relację. To zmienia charakter pracy:
                zamiast odtwarzać schemat, uczeń planuje, testuje i koryguje.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { step: '01', title: 'Konstrukcja', text: 'Uczeń wybiera cyfry, operatory i miejsce na planszy.' },
                  { step: '02', title: 'Weryfikacja', text: 'Sprawdza obie strony równania i kolejność działań.' },
                  { step: '03', title: 'Refleksja', text: 'Analizuje błąd i planuje kolejny ruch.' },
                ].map((item) => (
                  <div key={item.step} className="rounded-lg border border-border bg-card p-4">
                    <span className="font-mono text-[9px] text-primary">{item.step}</span>
                    <p className="mt-2 text-[12px] font-semibold">{item.title}</p>
                    <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Cele dydaktyczne</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Co chcemy wspierać?
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                To cele projektowe, a nie potwierdzone naukowo rezultaty. Pilotaż ma pomóc sprawdzić, które
                elementy są użyteczne w praktyce szkolnej.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {goals.map((goal) => {
                  const Icon = goal.icon
                  return (
                    <div key={goal.title} className="rounded-lg border border-border bg-card p-4">
                      <div className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-primary" />
                        <p className="text-[11px] font-semibold">{goal.title}</p>
                      </div>
                      <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">{goal.text}</p>
                    </div>
                  )
                })}
              </div>
            </section>

            <section>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Zasady projektowe</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Cztery decyzje, które kształtują produkt
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {principles.map((principle) => {
                  const Icon = principle.icon
                  return (
                    <div key={principle.title} className="rounded-xl border border-border bg-card p-5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-3 text-[12px] font-semibold">{principle.title}</p>
                      <p className="mt-1.5 text-[10px] leading-5 text-muted-foreground">{principle.text}</p>
                    </div>
                  )
                })}
              </div>
            </section>

            <section>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Transparentność</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Czego ten prototyp nie robi?</h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  'Nie diagnozuje uczniów indywidualnie ani nie tworzy profili kompetencji.',
                  'Nie formułuje diagnoz psychologicznych ani medycznych.',
                  'Nie twierdzi, że dane KPI dowodzą skuteczności dydaktycznej.',
                  'Nie deklaruje zgodności z xAPI — integracja nie została wdrożona.',
                  'Nie zawiera panelu rodzica, płatności ani pełnego multiplayera.',
                  'Nie integruje się z Librusem, Vulcanem ani dziennikiem elektronicznym.',
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-[10px] leading-4 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                    {item}
                  </p>
                ))}
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold-50/50 p-3 text-[10px] leading-4 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                Pełna implementacja silnika gry, rankingi i integracje zewnętrzne są planowane jako kolejne
                etapy po pilocie, a nie elementy obecnej wersji.
              </div>
            </section>

            <section>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Architektura prototypu</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Jak zbudowany jest demonstrator?</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Portal jest aplikacją React z TypeScriptem, podzieloną na niezależne warstwy. Dzięki temu
                planszę można w przyszłości podmienić na istniejący silnik NUMERABBLE bez przebudowy
                całego panelu.
              </p>
              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card">
                <table className="w-full text-left text-[10px]">
                  <tbody className="divide-y divide-border">
                    {[
                      ['Warstwa prezentacji', 'React, TypeScript, Tailwind CSS, komponenty GameBoard, TileRack, GameControls, TeacherDashboard.'],
                      ['Silnik demonstratora', 'Uproszczony walidator równań, plansza 15×15, H8, pola premiowe, kolejność działań.'],
                      ['Telemetria', 'Modularny TelemetryService zapisujący zdarzenia lokalnie; gotowy punkt rozszerzenia o adapter xAPI/LRS.'],
                      ['Dane', 'Modele School, Teacher, Classroom, TrainingSession, TelemetryEvent, EquationAttempt i ClassReport.'],
                      ['Przechowywanie', 'localStorage dla prototypu; brak zależności od płatnych API i zewnętrznych usług.'],
                    ].map(([label, value]) => (
                      <tr key={label}>
                        <th className="w-1/3 px-4 py-3 align-top font-semibold text-foreground">{label}</th>
                        <td className="px-4 py-3 leading-5 text-muted-foreground">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                <BookOpenCheck className="h-3.5 w-3.5" />
                Warto przeczytać
              </p>
              <div className="mt-3 space-y-2">
                {[
                  { to: '/jak-grac', label: 'Zasady i mechanika gry' },
                  { to: '/jak-grac#demonstrator', label: 'Ograniczenia demonstratora' },
                  { to: '/dla-szkol', label: 'Założenia programu pilotażowego' },
                  { to: '/materialy', label: 'Materiały i dokumenty' },
                  { to: '/prywatnosc', label: 'Informacja o ochronie danych' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5 text-[10px] font-medium transition hover:border-primary-200 hover:text-primary"
                  >
                    {link.label}
                    <ArrowRight className="h-3 w-3 opacity-40" />
                  </Link>
                ))}
              </div>
            </Card>

            <Card className="border-primary-100 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-primary-900/20">
              <Handshake className="h-4 w-4 text-primary" />
              <p className="mt-2 text-[11px] font-semibold">Współpraca naukowa</p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                Szukamy partnerów do rzetelnej ewaluacji pilotażu: uczelni, centrów doskonalenia nauczycieli
                i szkół gotowych dzielić się wnioskami.
              </p>
              <Link to="/kontakt" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-3 w-full' })}>
                Porozmawiajmy
              </Link>
            </Card>
          </aside>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6">
          <div>
            <p className="font-display text-lg font-semibold">Zobacz, jak koncepcja działa w praktyce.</p>
            <p className="mt-1 text-xs text-muted-foreground">Plansza, walidacja, telemetria i panel nauczyciela — w jednym prototypie.</p>
          </div>
          <div className="flex gap-2">
            <Link to="/gra" className={buttonVariants({ size: 'md' })}>
              Otwórz planszę
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/logowanie?next=/panel" className={buttonVariants({ variant: 'outline', size: 'md' })}>
              Demo panelu
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}