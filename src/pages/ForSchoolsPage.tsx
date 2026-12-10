import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  GraduationCap,
  Info,
  Laptop,
  Loader2,
  LockKeyhole,
  Mail,
  MonitorCheck,
  School,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select, Textarea, buttonVariants } from '../components/ui'

const formSchema = z.object({
  schoolName: z.string().trim().min(3, 'Podaj pełną nazwę placówki (min. 3 znaki).'),
  city: z.string().trim().min(2, 'Podaj miejscowość.'),
  schoolType: z.enum(['Szkoła podstawowa', 'Liceum ogólnokształcące', 'Zespół szkół', 'Inna placówka'], {
    message: 'Wybierz typ szkoły.',
  }),
  coordinator: z.string().trim().min(5, 'Podaj imię i nazwisko koordynatora.'),
  email: z.string().trim().email('Podaj poprawny służbowy adres e-mail.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9()\s-]{9,20}$/, 'Podaj poprawny numer telefonu (min. 9 znaków).'),
  classesCount: z.number({ message: 'Podaj liczbę klas.' }).min(1, 'Minimum 1 klasa.').max(20, 'Maksymalnie 20 klas w pilocie.'),
  duration: z.enum(['7 dni', '10 dni', '14 dni']),
  infrastructure: z.array(z.string()).min(1, 'Zaznacz co najmniej jedną opcję infrastruktury.'),
  notes: z.string().max(1000, 'Maksymalnie 1000 znaków.').optional(),
  demoConsent: z.boolean().refine((value) => value === true, { message: 'Potwierdź, że rozumiesz charakter wersji demonstracyjnej.' }),
})

type FormValues = z.infer<typeof formSchema>

const infrastructureOptions = [
  { value: 'Komputery lub tablety dla uczniów', icon: Laptop },
  { value: 'Rzutnik lub tablica interaktywna', icon: MonitorCheck },
  { value: 'Stabilne Wi-Fi w sali', icon: Wifi },
  { value: 'Potrzebne wsparcie techniczne', icon: Info },
]

const timeline = [
  { day: 'Dzień 1', title: 'Przygotowanie techniczne i odprawa', description: 'Krótka rozmowa z koordynatorem, sprawdzenie dostępu i kodu klasy. Bez instalacji.' },
  { day: 'Dzień 2', title: 'Lekcja pokazowa', description: '45 minut z klasą: wprowadzenie, demonstracja planszy i pierwsze równania.' },
  { day: 'Dni 3–4', title: 'Sesje utrwalające', description: 'Krótkie treningi 10–15 minut. Nauczyciel wybiera cel: kolejność działań lub dzielenie.' },
  { day: 'Dzień 5', title: 'Mini-turniej', description: 'Klasowy turniej z limitem 3 minut na ruch. Bez indywidualnych rankingów publicznych.' },
  { day: 'Dzień 6', title: 'Ankiety ewaluacyjne', description: 'Krótka mikroankieta ucznia i ankieta nauczyciela. Zbierane są opinie, nie dane osobowe.' },
  { day: 'Dzień 7', title: 'Raport i podsumowanie', description: 'Zbiorczy raport, rozmowa o wnioskach i decyzja o ewentualnym przedłużeniu do 14 dni.' },
]

export function ForSchoolsPage() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onBlur',
    defaultValues: {
      schoolName: '',
      city: '',
      schoolType: 'Szkoła podstawowa',
      coordinator: '',
      email: '',
      phone: '',
      classesCount: 2,
      duration: '7 dni',
      infrastructure: ['Komputery lub tablety dla uczniów'],
      notes: '',
      demoConsent: false,
    },
  })

  const errorCount = Object.keys(form.formState.errors).length

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    await new Promise((resolve) => window.setTimeout(resolve, 700))
    setIsSubmitting(false)
    setSubmitted(values)
    window.setTimeout(() => {
      document.getElementById('zgloszenie')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
  }

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border bg-navy text-white">
        <div className="absolute inset-0 surface-grid opacity-50" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-white/35">
            <Link to="/" className="hover:text-white">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/65">Dla szkół</span>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end">
            <div>
              <Badge variant="dark" className="border-teal-400/25 bg-teal-400/[0.08] text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                Nabór do pilotażu otwarty
              </Badge>
              <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Dołącz do programu pilotażowego NUMERABBLE EDU 2027
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
                Bezpłatny cykl dla dwóch szkół podstawowych i dwóch liceów. Krótkie sesje, gotowe
                scenariusze i zbiorczy raport — zaprojektowane tak, aby nie obciążać nauczyciela
                dodatkową biurokracją.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a href="#zgloszenie" className={buttonVariants({ size: 'lg' })}>
                  Zgłoś szkołę
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link to="/materialy" className={buttonVariants({ variant: 'outline-light', size: 'lg' })}>
                  Zobacz materiały
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Placówki w programie', value: '2 SP + 2 LO' },
                { label: 'Czas trwania', value: '7–14 dni' },
                { label: 'Lekcja pokazowa', value: '45 min' },
                { label: 'Koszt udziału', value: '0 zł' },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <p className="font-display text-lg font-semibold">{item.value}</p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.08em] text-white/35">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-14">
            <section>
              <SectionLabel>Czym jest platforma</SectionLabel>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Gra matematyczna z realnym wsparciem nauczyciela
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                NUMERABBLE EDU to portal pilotażowy zbudowany wokół strategicznej gry matematycznej.
                Uczniowie konstruują równania na planszy 15×15, a nauczyciel otrzymuje zbiorczy obraz
                przebiegu sesji: liczbę prób, poprawność, strukturę błędów i czas konstrukcji.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Sparkles, title: 'Gra', text: 'Aktywne konstruowanie równań, pola premiowe i strategiczne decyzje.' },
                  { icon: ClipboardList, title: 'Panel', text: 'Klasy, sesje, kody dostępu i telemetria bez arkuszy kalkulacyjnych.' },
                  { icon: ShieldCheck, title: 'Prywatność', text: 'Kody klas, stanowiska tymczasowe i statystyki zbiorcze zamiast kont uczniów.' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="rounded-lg border border-border bg-card p-4">
                      <Icon className="h-4 w-4 text-primary" />
                      <p className="mt-2 text-[12px] font-semibold">{item.title}</p>
                      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{item.text}</p>
                    </div>
                  )
                })}
              </div>
            </section>

            <section>
              <SectionLabel>Grupy docelowe</SectionLabel>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Dla kogo jest pilotaż?</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2">
                    <School className="h-4 w-4 text-primary" />
                    <p className="text-[12px] font-semibold">Szkoły podstawowe</p>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    Klasy IV–VIII. Początkowo 1–2 klasy lub grupy. Nacisk na intuicję liczbową, tabliczkę
                    mnożenia, kolejność działań i dzielenie bez reszty.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <p className="text-[12px] font-semibold">Licea ogólnokształcące</p>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    Trening rachunkowy i strategiczny. Praktyka w pamięciowym liczeniu, planowaniu ruchu i
                    analizie własnych błędów — bez kalkulatora.
                  </p>
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-[10px] leading-4 text-muted-foreground">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                Pilotaż nie wymaga wyposażania uczniów w indywidualne konta. Wystarczą stanowiska z
                przeglądarką i kodem sesji.
              </p>
            </section>

            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <SectionLabel>Harmonogram</SectionLabel>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Jak wygląda 7 dni pilotażu?</h2>
                </div>
                <Badge variant="gold">Może zostać rozszerzony do 14 dni</Badge>
              </div>
              <div className="mt-5 space-y-2">
                {timeline.map((item, index) => (
                  <div key={item.day} className="group relative flex gap-4 rounded-lg border border-border bg-card p-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary-100 bg-primary-50 font-mono text-[10px] font-semibold text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                        {index + 1}
                      </span>
                      {index < timeline.length - 1 ? <span className="mt-1 w-px flex-1 bg-border" aria-hidden="true" /> : null}
                    </div>
                    <div className="pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{item.day}</span>
                        <p className="text-[12px] font-semibold">{item.title}</p>
                      </div>
                      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-4 text-muted-foreground">
                Po dniu 7 szkoła może zdecydować o dodatkowych sesjach utrwalających do 14 dni. Terminy
                ustalane są indywidualnie z koordynatorem.
              </p>
            </section>

            <section>
              <SectionLabel>Przebieg zajęć</SectionLabel>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Minimalne przygotowanie, konkretne wnioski</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Clock3, title: 'Lekcja pokazowa 45 min', text: 'Wprowadzenie do zasad, wspólna rozgrywka i krótkie omówienie strategii.' },
                  { icon: CalendarDays, title: 'Sesje 10–15 min', text: 'Krótkie treningi na początku lub końcu lekcji. Bez zajmowania całego materiału.' },
                  { icon: Users, title: 'Mini-turniej', text: 'Klasowy format z limitem czasu. Wyniki zbiorcze, bez publicznych rankingów.' },
                  { icon: ClipboardList, title: 'Raport końcowy', text: 'Trendy, błędy, porównanie startu i finału oraz miejsce na komentarz nauczyciela.' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="flex gap-3 rounded-lg border border-border bg-card p-4">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="text-[11px] font-semibold">{item.title}</p>
                        <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{item.text}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <SectionLabel>Wymagania techniczne</SectionLabel>
              <h2 className="mt-2 font-display text-xl font-semibold tracking-tight">Bez instalacji i bez kont uczniów</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Laptop, label: 'Komputer, tablet lub laptop z przeglądarką', detail: 'Aktualna wersja Chrome, Safari, Edge lub Firefox.' },
                  { icon: Wifi, label: 'Połączenie z internetem', detail: 'Do wczytania portalu i zapisu sesji. Prototyp działa też lokalnie.' },
                  { icon: MonitorCheck, label: 'Rzutnik lub tablica (opcjonalnie)', detail: 'Przydatne do wspólnego omówienia planszy i zasad.' },
                  { icon: LockKeyhole, label: 'Kod klasy lub sesji', detail: 'Uczniowie dołączają bez imion, nazwisk i adresów e-mail.' },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="flex items-start gap-2.5">
                      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <div>
                        <p className="text-[11px] font-medium">{item.label}</p>
                        <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{item.detail}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section>
              <SectionLabel>Dane i prywatność</SectionLabel>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Zbieramy tylko to, co potrzebne</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  'Brak obowiązkowych kont i danych uczniów',
                  'Identyfikacja przez kod klasy, sesji i stanowiska',
                  'Statystyki zbiorcze zamiast profili indywidualnych',
                  'Brak reklam i otwartego czatu między uczniami',
                  'Dane szkół rozdzielone w panelu',
                  'Możliwość wyczyszczenia danych demonstratora',
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                    {item}
                  </p>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold-50/50 p-3 text-[10px] leading-4 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                Stosowanie kodów nie zwalnia automatycznie szkoły ani operatora z obowiązków wynikających z
                RODO. Zakres danych i podstawy przetwarzania wymagają odrębnej weryfikacji przed wdrożeniem.
              </p>
            </section>

            <section>
              <SectionLabel>Zasady udziału</SectionLabel>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Czego oczekujemy od szkoły?</h2>
              <div className="mt-4 space-y-2.5">
                {[
                  'Wyznaczenie nauczyciela-koordynatora do kontaktu i prowadzenia sesji.',
                  'Przeprowadzenie lekcji pokazowej oraz 3–5 krótkich sesji treningowych.',
                  'Zapewnienie sali z dostępem do przeglądarki i sieci.',
                  'Udział w krótkiej ankiecie ewaluacyjnej po zakończeniu cyklu.',
                  'Brak udostępniania danych uczniów poza zbiorczym raportem.',
                ].map((item, index) => (
                  <div key={item} className="flex items-start gap-3 rounded-lg border border-border bg-card px-4 py-3">
                    <span className="font-mono text-[10px] text-primary">{String(index + 1).padStart(2, '0')}</span>
                    <p className="text-[11px] leading-5 text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="zgloszenie" className="scroll-mt-24">
              <div className="rounded-xl border border-border bg-card shadow-soft">
                <div className="border-b border-border p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Formularz zgłoszenia</p>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">Zgłoś szkołę do pilotażu</h2>
                  <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground">
                    Wypełnij dane placówki i koordynatora. Formularz jest częścią prototypu — po wysłaniu
                    zobaczysz podsumowanie, ale zgłoszenie nie zostanie przesłane na serwer.
                  </p>
                  {submitted ? (
                    <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50 p-4 dark:border-teal-900 dark:bg-teal-900/20">
                      <p className="flex items-center gap-2 text-[12px] font-semibold text-teal-800 dark:text-teal-200">
                        <CheckCircle2 className="h-4 w-4" />
                        Formularz wypełniony poprawnie
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-teal-700/80 dark:text-teal-200/70">
                        To wersja demonstracyjna. Zgłoszenie szkoły nie zostało wysłane ani zapisane na
                        serwerze. W docelowym wdrożeniu trafiłoby do zespołu NUMERABBLE EDU.
                      </p>
                    </div>
                  ) : null}
                </div>

                {submitted ? (
                  <div className="p-5 sm:p-6">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <SummaryItem label="Placówka" value={submitted.schoolName} />
                      <SummaryItem label="Miejscowość" value={submitted.city} />
                      <SummaryItem label="Typ szkoły" value={submitted.schoolType} />
                      <SummaryItem label="Koordynator" value={submitted.coordinator} />
                      <SummaryItem label="E-mail" value={submitted.email} />
                      <SummaryItem label="Telefon" value={submitted.phone} />
                      <SummaryItem label="Liczba klas" value={`${submitted.classesCount}`} />
                      <SummaryItem label="Planowany czas" value={submitted.duration} />
                    </div>
                    <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Infrastruktura</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {submitted.infrastructure.map((item) => (
                          <Badge key={item} variant="neutral">{item}</Badge>
                        ))}
                      </div>
                      {submitted.notes ? (
                        <>
                          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Dodatkowe informacje</p>
                          <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{submitted.notes}</p>
                        </>
                      ) : null}
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          form.reset()
                          setSubmitted(null)
                        }}
                      >
                        Wypełnij ponownie
                      </Button>
                      <Link to="/materialy" className={buttonVariants({ variant: 'default' })}>
                        Zobacz materiały dla szkół
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={form.handleSubmit(onSubmit)} className="p-5 sm:p-6" noValidate>
                    {errorCount > 0 ? (
                      <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300" role="alert">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        Formularz zawiera {errorCount} {errorCount === 1 ? 'błąd' : 'błędy'} do poprawy.
                      </div>
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Nazwa placówki" htmlFor="schoolName" error={form.formState.errors.schoolName?.message} className="sm:col-span-2">
                        <Input id="schoolName" placeholder="np. Szkoła Podstawowa nr 3" {...form.register('schoolName')} aria-invalid={Boolean(form.formState.errors.schoolName)} />
                      </Field>
                      <Field label="Miejscowość" htmlFor="city" error={form.formState.errors.city?.message}>
                        <Input id="city" placeholder="np. Kraków" {...form.register('city')} aria-invalid={Boolean(form.formState.errors.city)} />
                      </Field>
                      <Field label="Typ szkoły" htmlFor="schoolType" error={form.formState.errors.schoolType?.message}>
                        <Select id="schoolType" {...form.register('schoolType')}>
                          <option>Szkoła podstawowa</option>
                          <option>Liceum ogólnokształcące</option>
                          <option>Zespół szkół</option>
                          <option>Inna placówka</option>
                        </Select>
                      </Field>
                      <Field label="Imię i nazwisko koordynatora" htmlFor="coordinator" error={form.formState.errors.coordinator?.message}>
                        <Input id="coordinator" placeholder="np. Anna Kowalska" {...form.register('coordinator')} aria-invalid={Boolean(form.formState.errors.coordinator)} />
                      </Field>
                      <Field label="Służbowy adres e-mail" htmlFor="email" error={form.formState.errors.email?.message}>
                        <Input id="email" type="email" placeholder="nauczyciel@szkola.edu.pl" {...form.register('email')} aria-invalid={Boolean(form.formState.errors.email)} />
                      </Field>
                      <Field label="Telefon kontaktowy" htmlFor="phone" error={form.formState.errors.phone?.message}>
                        <Input id="phone" type="tel" placeholder="+48 512 373 711" {...form.register('phone')} aria-invalid={Boolean(form.formState.errors.phone)} />
                      </Field>
                      <Field label="Orientacyjna liczba klas" htmlFor="classesCount" error={form.formState.errors.classesCount?.message}>
                        <Input id="classesCount" type="number" min={1} max={20} {...form.register('classesCount', { valueAsNumber: true })} aria-invalid={Boolean(form.formState.errors.classesCount)} />
                      </Field>
                      <Field label="Planowany czas pilotażu" htmlFor="duration" error={form.formState.errors.duration?.message}>
                        <Select id="duration" {...form.register('duration')}>
                          <option>7 dni</option>
                          <option>10 dni</option>
                          <option>14 dni</option>
                        </Select>
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Dostępna infrastruktura" error={form.formState.errors.infrastructure?.message}>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {infrastructureOptions.map((option) => {
                              const Icon = option.icon
                              return (
                                <label
                                  key={option.value}
                                  className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-input bg-background px-3 py-2.5 text-[11px] transition hover:bg-muted/40 has-[:checked]:border-primary/50 has-[:checked]:bg-primary-50/50 dark:has-[:checked]:bg-primary-900/20"
                                >
                                  <input
                                    type="checkbox"
                                    value={option.value}
                                    className="mt-0.5 h-3.5 w-3.5 rounded border-border text-primary focus:ring-primary"
                                    {...form.register('infrastructure')}
                                  />
                                  <span className="flex-1">{option.value}</span>
                                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                                </label>
                              )
                            })}
                          </div>
                        </Field>
                      </div>
                      <Field label="Dodatkowe informacje" htmlFor="notes" optional error={form.formState.errors.notes?.message} className="sm:col-span-2">
                        <Textarea id="notes" placeholder="Np. liczba uczniów, planowane terminy, pytania organizacyjne…" {...form.register('notes')} />
                      </Field>
                    </div>

                    <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                      <input
                        type="checkbox"
                        className="mt-0.5 h-3.5 w-3.5 rounded border-border text-primary focus:ring-primary"
                        {...form.register('demoConsent')}
                        aria-invalid={Boolean(form.formState.errors.demoConsent)}
                      />
                      <span className="text-[10px] leading-4 text-muted-foreground">
                        Rozumiem, że to wersja demonstracyjna, a moje dane nie zostaną wysłane ani zapisane
                        na serwerze. W docelowym wdrożeniu zgłoszenie byłoby przetwarzane zgodnie z
                        informacją o ochronie danych.
                      </span>
                    </label>
                    {form.formState.errors.demoConsent ? (
                      <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400" role="alert">
                        {form.formState.errors.demoConsent.message}
                      </p>
                    ) : null}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <p className="text-[10px] leading-4 text-muted-foreground">
                        Pola oznaczone bez „opcjonalne” są wymagane. Nie zbieramy danych uczniów.
                      </p>
                      <Button type="submit" size="lg" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                        {isSubmitting ? 'Sprawdzanie formularza…' : 'Wyślij zgłoszenie (demo)'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Korzyści dla nauczyciela</p>
              <ul className="mt-3 space-y-3">
                {[
                  'Gotowe scenariusze — bez przygotowywania materiałów od zera.',
                  'Panel z klasami, sesjami i kodami dostępu.',
                  'Zbiorczy raport zamiast ręcznego liczenia.',
                  'Zaświadczenie dla nauczyciela-koordynatora.',
                  'Certyfikat uczestnictwa dla placówki.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="border-primary-100 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-primary-900/20">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                Najszybszy sposób poznania produktu
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                Otwórz demo panelu nauczyciela. Utwórz klasę, sesję i zobacz telemetrię bez rejestracji.
              </p>
              <Link to="/logowanie?next=/panel" className={buttonVariants({ size: 'sm', className: 'mt-3 w-full' })}>
                Otwórz demo panelu
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            <Card className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Kontakt bezpośredni</p>
              <a href="mailto:kontakt@numerabble.edu.pl" className="mt-3 flex items-center gap-2 text-[11px] font-medium text-primary hover:underline">
                <Mail className="h-3.5 w-3.5" />
                kontakt@numerabble.edu.pl
              </a>
              <a href="tel:+48512373711" className="mt-2 flex items-center gap-2 text-[11px] font-medium text-primary hover:underline">
                <Users className="h-3.5 w-3.5" />
                Tel. 512 373 711
              </a>
              <p className="mt-3 text-[10px] leading-4 text-muted-foreground">
                Odpowiadamy w dni robocze. W sprawach pilotażu podaj nazwę placówki i planowany termin.
              </p>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">{children}</p>
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-3">
      <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-[11px] font-medium">{value}</p>
    </div>
  )
}