import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  Braces,
  Calculator,
  CheckCircle2,
  Clock3,
  Divide,
  Grid3X3,
  Info,
  Keyboard,
  Layers,
  Lightbulb,
  ShieldQuestion,
  Sparkles,
  Star,
  Timer,
  XCircle,
} from 'lucide-react'
import { Badge, buttonVariants, Card } from '../components/ui'

const sections = [
  { id: 'cel', label: 'Cel gry' },
  { id: 'plansza', label: 'Plansza i premie' },
  { id: 'kafelki', label: 'Kafelki i stojak' },
  { id: 'rownania', label: 'Budowanie równań' },
  { id: 'kolejnosc', label: 'Kolejność działań' },
  { id: 'dzielenie', label: 'Dzielenie bez reszty' },
  { id: 'odwrocone', label: 'Zapis odwrócony' },
  { id: 'joker', label: 'Wielki Joker' },
  { id: 'punktacja', label: 'Punktacja' },
  { id: 'tryby', label: 'Tryby czasu' },
  { id: 'demonstrator', label: 'Demonstrator' },
]

export function HowToPlayPage() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border bg-navy text-white">
        <div className="absolute inset-0 surface-grid opacity-50" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-white/35">
            <Link to="/" className="hover:text-white">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/65">Jak grać</span>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <Badge variant="dark" className="border-cyan/25 bg-cyan/[0.08] text-cyan">
                <BookOpenCheck className="h-3 w-3" />
                Zasady i mechanika
              </Badge>
              <h1 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Równania zamiast słów. Logika zamiast losowania.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                NUMERABBLE to gra matematyczna w układzie krzyżówkowym. Gracz konstruuje poprawne równania
                z cyfr i operatorów, wykorzystując pola premiowe oraz kafelki już znajdujące się na planszy.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link to="/gra" className={buttonVariants({ variant: 'default', size: 'lg' })}>
                  Zagraj w demonstratorze
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/materialy" className={buttonVariants({ variant: 'outline-light', size: 'lg' })}>
                  Materiały dla nauczyciela
                </Link>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/30">Przykład równania</p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {['6', '×', '4', '=', '2', '4'].map((tile, index) => (
                  <span
                    key={`${tile}-${index}`}
                    className={
                      tile === '='
                        ? 'flex h-11 w-9 items-center justify-center rounded bg-gold font-display text-lg font-bold text-navy shadow-tile'
                        : /[×]/.test(tile)
                          ? 'flex h-11 w-9 items-center justify-center rounded bg-primary-500 font-display text-lg font-bold text-white shadow-tile'
                          : 'flex h-11 w-9 items-center justify-center rounded bg-[#F6F1E4] font-display text-lg font-bold text-navy shadow-tile'
                    }
                  >
                    {tile}
                  </span>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-teal-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Poprawne równanie. Wartość po obu stronach jest taka sama.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-[9px] text-white/35">
                <span>7 cyfr</span>
                <span>2 operatory</span>
                <span>1 znak „=”</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Na tej stronie</p>
              <nav aria-label="Spis treści" className="mt-3 flex flex-col gap-0.5 border-l border-border">
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group -ml-px border-l border-transparent py-1.5 pl-4 text-[11px] text-muted-foreground transition hover:border-primary hover:text-foreground"
                  >
                    <span className="mr-1.5 font-mono text-[9px] text-muted-foreground/50">{String(index + 1).padStart(2, '0')}</span>
                    {section.label}
                  </a>
                ))}
              </nav>
              <div className="mt-6 rounded-lg border border-border bg-card p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                  <ShieldQuestion className="h-3 w-3 text-primary" />
                  Ważne zastrzeżenie
                </p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  Sekcja „Demonstrator” wyjaśnia, które elementy prototypu są uproszczone względem pełnego
                  silnika gry.
                </p>
              </div>
            </div>
          </aside>

          <article className="min-w-0 space-y-12">
            <Section id="cel" number="01" title="Cel gry">
              <p>
                Celem jest skonstruowanie poprawnego równania matematycznego na planszy 15×15. Równania
                łączą się ze sobą w układzie przypominającym krzyżówkę: nowe kafelki muszą przylegać do
                kafelków już zatwierdzonych.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Calculator, title: 'Poprawność', text: 'Obie strony znaku „=” muszą mieć tę samą wartość.' },
                  { icon: Layers, title: 'Połączenie', text: 'Nowe działanie musi łączyć się z istniejącym układem.' },
                  { icon: Star, title: 'Strategia', text: 'Pola premiowe i oszczędzanie kafelków zwiększają wynik.' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="rounded-lg border border-border bg-card p-4">
                      <Icon className="h-4 w-4 text-primary" />
                      <p className="mt-2 text-[12px] font-semibold">{item.title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{item.text}</p>
                    </div>
                  )
                })}
              </div>
            </Section>

            <Section id="plansza" number="02" title="Plansza i pola premiowe">
              <p>
                Plansza ma 15 kolumn (A–O) i 15 wierszy (1–15). Centralne pole <strong>H8</strong> to Wielki
                Joker. Na planszy znajdują się pola premiowe, które zwiększają punktację kafelka umieszczonego
                na danym polu.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { value: '×5', label: 'Pole premiowe', cells: 'F6, J6, F10, J10', color: 'teal' },
                  { value: '×10', label: 'Pole premiowe', cells: 'D4, L4, D12, L12', color: 'cyan' },
                  { value: '×20', label: 'Pole premiowe', cells: 'B2, N2, B14, N14', color: 'gold' },
                ].map((premium) => (
                  <div
                    key={premium.value}
                    className={
                      premium.color === 'gold'
                        ? 'rounded-lg border border-gold/30 bg-gold-50 p-4 dark:bg-gold-700/10'
                        : premium.color === 'cyan'
                          ? 'rounded-lg border border-cyan-200 bg-cyan-50 p-4 dark:border-cyan-900 dark:bg-cyan-900/20'
                          : 'rounded-lg border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-900/20'
                    }
                  >
                    <p className="font-display text-xl font-semibold">{premium.value}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {premium.label}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-muted-foreground">{premium.cells}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-start gap-3 rounded-lg border border-primary-100 bg-primary-50/60 p-4 dark:border-primary-900 dark:bg-primary-900/20">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                <p className="text-[11px] leading-5 text-muted-foreground">
                  <strong className="text-foreground">H8 — Wielki Joker.</strong> W demonstratorze może
                  reprezentować cyfrę, która czyni powstałe równanie poprawnym. Po zatwierdzeniu ruchu system
                  pokazuje zinterpretowaną wartość.
                </p>
              </div>
            </Section>

            <Section id="kafelki" number="03" title="Kafelki i stojak">
              <p>
                Na stojaku znajduje się 7 cyfr oraz 2 znaki działań. Znak równości jest dostępny osobno i
                nie zajmuje miejsca na stojaku. Wszystkie kafelki można umieszczać na pustych polach planszy
                i cofać przed zatwierdzeniem ruchu.
              </p>
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="grid grid-cols-9 gap-1.5">
                  {['7', '2', '5', '9', '1', '6', '3', '+', '÷'].map((tile) => (
                    <div
                      key={tile}
                      className={
                        /[+÷]/.test(tile)
                          ? 'flex aspect-[0.82] items-center justify-center rounded bg-primary-500 font-display text-sm font-bold text-white shadow-tile'
                          : 'flex aspect-[0.82] items-center justify-center rounded bg-[#F6F1E4] font-display text-sm font-bold text-navy shadow-tile'
                      }
                    >
                      {tile}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex h-8 items-center justify-center gap-2 rounded border border-gold/30 bg-gold/10 text-[11px] font-semibold text-gold-700 dark:text-gold-300">
                  <span className="font-display text-base">=</span>
                  Znak równości — dostępny zawsze
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Point icon={Grid3X3} title="Cyfry tworzą liczby" text="Sąsiednie cyfry w jednym wierszu lub kolumnie tworzą liczbę wielocyfrową, np. 2 i 4 to 24." />
                <Point icon={Layers} title="Operatory łączą liczby" text="Dostępne działania to dodawanie, odejmowanie, mnożenie i dzielenie." />
              </div>
            </Section>

            <Section id="rownania" number="04" title="Budowanie równań">
              <p>
                Ruch jest poprawny, gdy wszystkie nowo powstałe ciągi tworzą prawidłowe równania z jednym
                znakiem „=”. Nowe kafelki muszą łączyć się z układem już obecnym na planszy.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ExampleBox correct title="Tak" text="Równanie poprawne — obie strony równe.">
                  <TileRow values={['2', '×', '3', '=', '6']} />
                </ExampleBox>
                <ExampleBox title="Nie" text="Błędny wynik — lewa strona nie równa się prawej.">
                  <TileRow values={['7', '+', '5', '=', '1', '3']} />
                </ExampleBox>
              </div>
            </Section>

            <Section id="kolejnosc" number="05" title="Kolejność działań">
              <p>
                Najpierw wykonuje się mnożenie i dzielenie, potem dodawanie i odejmowanie. NUMERABBLE nie
                wymaga wpisywania nawiasów — hierarchia działań tworzy tzw. wirtualne nawiasy.
              </p>
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Wirtualne nawiasy</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-sm">
                  <span className="rounded bg-muted px-2 py-1">2 + 3 × 4</span>
                  <span className="text-muted-foreground">=</span>
                  <span className="rounded bg-primary-50 px-2 py-1 text-primary-700 dark:bg-primary-900/40 dark:text-primary-200">2 + (3 × 4)</span>
                  <span className="text-muted-foreground">=</span>
                  <span className="rounded bg-teal-50 px-2 py-1 font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">14</span>
                </div>
                <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                  Zapis <span className="font-mono">2 + 3 × 4 = 20</span> jest błędny, ponieważ pomija
                  kolejność działań. Demonstrator rozpoznaje ten błąd jako osobną kategorię.
                </p>
              </div>
            </Section>

            <Section id="dzielenie" number="06" title="Dzielenie bez reszty">
              <p>
                Każde dzielenie musi dawać liczbę całkowitą. Dzielenie przez zero oraz mnożenie przez zero
                są niedozwolone. Dzięki temu gra trenuje rachunek pamięciowy i kontrolę wyniku.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ExampleBox correct title="Poprawne" text="24 ÷ 6 = 4, bez reszty.">
                  <TileRow values={['2', '4', '÷', '6', '=', '4']} />
                </ExampleBox>
                <ExampleBox title="Niepoprawne" text="7 ÷ 2 daje resztę — działanie jest odrzucane.">
                  <TileRow values={['7', '÷', '2', '=', '3']} />
                </ExampleBox>
              </div>
              <Point icon={Divide} title="Dzielenie a wynik" text="W demonstratorze sprawdzany jest każdy etap dzielenia. Wynik pośredni również musi być liczbą całkowitą." />
            </Section>

            <Section id="odwrocone" number="07" title="Znak równości i zapis odwrócony">
              <p>
                Znak równości nie oznacza „tu pojawi się wynik”. Opisuje relację między dwiema stronami.
                Dlatego poprawne jest zarówno <span className="font-mono">6 × 4 = 24</span>, jak i zapis
                odwrócony <span className="font-mono">24 = 6 × 4</span>. W panelu nauczyciela udział takich
                równań jest osobnym wskaźnikiem.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ExampleBox correct title="Zapis standardowy" text="Działanie po lewej, wynik po prawej.">
                  <TileRow values={['8', '×', '3', '=', '2', '4']} />
                </ExampleBox>
                <ExampleBox correct title="Zapis odwrócony" text="Wynik po lewej, działanie po prawej.">
                  <TileRow values={['2', '4', '=', '8', '×', '3']} />
                </ExampleBox>
              </div>
            </Section>

            <Section id="joker" number="08" title="Wielki Joker">
              <p>
                Centralne pole H8 zawiera Wielki Joker. W oryginalnej grze pełni funkcję specjalnego
                kafelka. W uproszczonym demonstratorze Joker przyjmuje cyfrę potrzebną do tego, aby
                powstałe równanie było poprawne.
              </p>
              <div className="rounded-xl border border-gold/30 bg-gold-50/60 p-5 dark:border-gold-700/40 dark:bg-gold-700/10">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-gradient-to-br from-gold-200 via-gold-400 to-gold-500 text-navy shadow-tile">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold">Joker = 4</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">6 × ★ = 24</p>
                  </div>
                  <p className="ml-auto max-w-sm text-[10px] leading-4 text-muted-foreground">
                    Po zatwierdzeniu ruchu demonstrator pokaże wartość przypisaną Jokerowi. Nie jest to
                    pełna implementacja mechaniki jokerów z oryginalnego silnika.
                  </p>
                </div>
              </div>
            </Section>

            <Section id="punktacja" number="09" title="Punktacja">
              <p>
                Oficjalna punktacja NUMERABBLE zależy od zatwierdzonego systemu gry. Poniższa tabela opisuje
                wyłącznie <strong>punktację demonstratora</strong> i służy do pokazania interakcji.
              </p>
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-muted/60 text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Element</th>
                      <th className="px-4 py-2.5 font-semibold">Punkty (demo)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr><td className="px-4 py-2.5">Cyfra</td><td className="px-4 py-2.5 font-mono">wartość × 2</td></tr>
                    <tr><td className="px-4 py-2.5">Operator</td><td className="px-4 py-2.5 font-mono">+5</td></tr>
                    <tr><td className="px-4 py-2.5">Znak równości</td><td className="px-4 py-2.5 font-mono">+2</td></tr>
                    <tr><td className="px-4 py-2.5">Pole premiowe</td><td className="px-4 py-2.5 font-mono">mnożnik ×5 / ×10 / ×20</td></tr>
                    <tr><td className="px-4 py-2.5">Równanie odwrócone</td><td className="px-4 py-2.5 font-mono">+10</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                Punktacja nie jest dowodem skuteczności dydaktycznej ani oficjalnym rankingiem. W panelu
                nauczyciela priorytetem są wskaźniki uczenia się, nie wynik punktowy.
              </p>
            </Section>

            <Section id="tryby" number="10" title="Tryby czasu">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-5">
                  <Clock3 className="h-4 w-4 text-teal" />
                  <p className="mt-2 text-[12px] font-semibold">Tryb bez limitu czasu</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    Domyślny tryb treningowy. Gracz ma czas na analizę i poprawę ruchu. Zegar pokazuje czas
                    rozgrywki, ale nie wymusza zakończenia tury.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-5">
                  <Timer className="h-4 w-4 text-gold-600" />
                  <p className="mt-2 text-[12px] font-semibold">Tryb turniejowy</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    3 minuty na ruch. Po upływie czasu ruch zostaje oddany, a kafelki wracają na stojak.
                    Tryb można włączyć przełącznikiem przy zegarze.
                  </p>
                </div>
              </div>
            </Section>

            <Section id="demonstrator" number="11" title="Demonstrator a pełny silnik">
              <div className="rounded-xl border border-gold/30 bg-gold-50/50 p-5 dark:border-gold-700/40 dark:bg-gold-700/10">
                <p className="flex items-center gap-2 text-[12px] font-semibold">
                  <Lightbulb className="h-4 w-4 text-gold-600" />
                  Wyraźne ograniczenia prototypu
                </p>
                <p className="mt-2 max-w-3xl text-[11px] leading-5 text-muted-foreground">
                  Portal zawiera autorski, uproszczony walidator równań. Nie jest to pełna implementacja
                  oryginalnego silnika NUMERABBLE. Celem jest pokazanie przepływu produktu, a nie
                  rozgrywka turniejowa o pełnej zgodności.
                </p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-teal-200 bg-card p-4 dark:border-teal-900">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Działa w demonstratorze
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-muted-foreground">
                    <li>• wybór i cofanie kafelków, pola premiowe, H8;</li>
                    <li>• walidacja równań w poziomie i pionie;</li>
                    <li>• kolejność działań, dzielenie bez reszty, zero;</li>
                    <li>• zapis odwrócony i podstawowa obsługa Jokera;</li>
                    <li>• lokalna telemetria i aktualizacja wybranych wskaźników.</li>
                  </ul>
                </div>
                <div className="rounded-lg border border-border bg-muted/40 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                    <XCircle className="h-3.5 w-3.5" />
                    Poza zakresem prototypu
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[10px] leading-4 text-muted-foreground">
                    <li>• oficjalna dystrybucja i losowanie kafelków;</li>
                    <li>• pełne zasady turniejowe i rankingi;</li>
                    <li>• pełny multiplayer online;</li>
                    <li>• integracja xAPI / Learning Record Store;</li>
                    <li>• adaptacyjny silnik AI i diagnostyka indywidualna.</li>
                  </ul>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <Keyboard className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p className="text-[10px] leading-5 text-muted-foreground">
                  Plansza obsługuje klawiaturę: <span className="kbd bg-muted text-foreground">Tab</span>{" "}
                  przenosi fokus, a strzałki poruszają się między polami. Kafelki ze stojaka są przyciskami
                  z czytelnym stanem wyboru.
                </p>
              </div>
            </Section>

            <Card className="border-primary-100 bg-primary-50/40 p-6 dark:border-primary-900 dark:bg-primary-900/20">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-semibold">Najlepiej uczyć się przez działanie.</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Otwórz planszę, wykonaj pierwszy ruch i zobacz, jak zdarzenie trafia do telemetrii.
                  </p>
                </div>
                <Link to="/gra" className={buttonVariants({ size: 'lg' })}>
                  Przejdź do rozgrywki
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          </article>
        </div>
      </div>
    </div>
  )
}

function Section({
  id,
  number,
  title,
  children,
}: {
  id: string
  number: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[10px] text-primary">{number}</span>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>
      <h2 className="mt-3 font-display text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      <div className="mt-3 space-y-4 text-[13px] leading-6 text-muted-foreground">{children}</div>
    </section>
  )
}

function ExampleBox({
  correct,
  title,
  text,
  children,
}: {
  correct?: boolean
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <div
      className={
        correct
          ? 'rounded-xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-900 dark:bg-teal-900/10'
          : 'rounded-xl border border-border bg-card p-4'
      }
    >
      <div className="flex items-center gap-2">
        {correct ? (
          <CheckCircle2 className="h-4 w-4 text-teal-600" />
        ) : (
          <XCircle className="h-4 w-4 text-red-500" />
        )}
        <span className="text-[11px] font-semibold">{title}</span>
      </div>
      <div className="mt-3">{children}</div>
      <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{text}</p>
    </div>
  )
}

function TileRow({ values }: { values: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className={
            value === '='
              ? 'flex h-9 w-8 items-center justify-center rounded bg-gold font-display text-sm font-bold text-navy shadow-tile'
              : /[+−×÷]/.test(value)
                ? 'flex h-9 w-8 items-center justify-center rounded bg-primary-500 font-display text-sm font-bold text-white shadow-tile'
                : 'flex h-9 w-8 items-center justify-center rounded bg-[#F6F1E4] font-display text-sm font-bold text-navy shadow-tile'
          }
        >
          {value}
        </span>
      ))}
    </div>
  )
}

function Point({ icon: Icon, title, text }: { icon: typeof Braces; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-card p-4">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div>
        <p className="text-[11px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{text}</p>
      </div>
    </div>
  )
}