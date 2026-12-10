import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  CheckCircle2,
  ChevronDown,
  Clock3,
  GraduationCap,
  Handshake,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { Badge, Button, Card, Field, Input, Select, Textarea, buttonVariants } from '../components/ui'

const schema = z.object({
  name: z.string().trim().min(3, 'Podaj imię i nazwisko lub nazwę instytucji.'),
  email: z.string().trim().email('Podaj poprawny adres e-mail.'),
  role: z.enum(['Nauczyciel', 'Dyrektor szkoły', 'Rodzic / opiekun', 'Partner naukowy', 'Inna osoba']),
  topic: z.enum(['Program pilotażowy', 'Panel nauczyciela', 'Materiały dydaktyczne', 'Współpraca naukowa', 'Inne']),
  message: z.string().trim().min(20, 'Opisz sprawę w co najmniej 20 znakach.').max(1500, 'Maksymalnie 1500 znaków.'),
  consent: z.boolean().refine((value) => value === true, { message: 'Potwierdź, że rozumiesz charakter wersji demonstracyjnej.' }),
})

type FormValues = z.infer<typeof schema>

const faqs = [
  {
    question: 'Czy pilotaż jest płatny?',
    answer:
      'Nie. Udział szkół w pilocie NUMERABBLE EDU 2027 jest bezpłatny. Program obejmuje dostęp do portalu, materiały i raport zbiorczy.',
  },
  {
    question: 'Czy uczniowie muszą zakładać konta?',
    answer:
      'Nie. Uczniowie dołączają kodem klasy lub sesji. Prototyp nie wymaga imion, nazwisk ani adresów e-mail uczniów.',
  },
  {
    question: 'Czego potrzebuje szkoła?',
    answer:
      'Sali z dostępem do przeglądarki i internetu, nauczyciela-koordynatora oraz ok. 45 minut na lekcję pokazową. Reszta sesji to 10–15 minut.',
  },
  {
    question: 'Czy dane z pilotażu są prawdziwe?',
    answer:
      'Dane widoczne w panelu są demonstracyjne. Prototyp nie zawiera rzeczywistych danych uczniów ani wyników rzeczywistego pilotażu.',
  },
  {
    question: 'Czy portal integruje się z dziennikiem elektronicznym?',
    answer:
      'Nie. Integracje z Librusem, Vulcanem i systemami dzienników nie są częścią tej wersji. To potencjalny kierunek po pilocie.',
  },
]

export function ContactPage() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null)
  const [sending, setSending] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      role: 'Nauczyciel',
      topic: 'Program pilotażowy',
      message: '',
      consent: false,
    },
  })

  const onSubmit = async (values: FormValues) => {
    setSending(true)
    await new Promise((resolve) => window.setTimeout(resolve, 600))
    setSending(false)
    setSubmitted(values)
  }

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="container-page py-10 sm:py-14">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">Kontakt</span>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_0.7fr] lg:items-end">
            <div>
              <Badge variant="default">
                <MessageSquare className="h-3 w-3" />
                Kontakt
              </Badge>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Porozmawiajmy o pilocie w Twojej szkole
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                Masz pytanie o program, panel nauczyciela albo materiały? Napisz. W sprawach zgłoszenia
                placówki wygodniejszy będzie formularz na stronie „Dla szkół”.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/dla-szkol#zgloszenie" className={buttonVariants({ size: 'md' })}>
                <GraduationCap className="h-4 w-4" />
                Zgłoś szkołę
              </Link>
              <Link to="/materialy" className={buttonVariants({ variant: 'outline', size: 'md' })}>
                Materiały
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {submitted ? (
              <Card className="p-6">
                <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300">
                  <CheckCircle2 className="h-5 w-5" />
                  <p className="font-display text-lg font-semibold">Wiadomość przygotowana</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Dziękujemy, {submitted.name.split(' ')[0]}. To wersja demonstracyjna — wiadomość nie została
                  wysłana na serwer. W docelowym wdrożeniu trafiłaby na adres kontakt@numerabble.edu.pl.
                </p>
                <div className="mt-4 rounded-lg border border-border bg-muted/40 p-4">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Temat</p>
                  <p className="mt-1 text-[12px] font-semibold">{submitted.topic}</p>
                  <p className="mt-2 whitespace-pre-line text-[11px] leading-5 text-muted-foreground">{submitted.message}</p>
                </div>
                <Button variant="outline" className="mt-4" onClick={() => { form.reset(); setSubmitted(null) }}>
                  Napisz kolejną wiadomość
                </Button>
              </Card>
            ) : (
              <Card className="p-5 sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">Formularz kontaktowy</p>
                <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">Jak możemy pomóc?</h2>
                <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Imię i nazwisko / instytucja" htmlFor="name" error={form.formState.errors.name?.message}>
                      <Input id="name" placeholder="np. Anna Kowalska" {...form.register('name')} aria-invalid={Boolean(form.formState.errors.name)} />
                    </Field>
                    <Field label="Adres e-mail" htmlFor="email" error={form.formState.errors.email?.message}>
                      <Input id="email" type="email" placeholder="anna@szkola.edu.pl" {...form.register('email')} aria-invalid={Boolean(form.formState.errors.email)} />
                    </Field>
                    <Field label="Kim jesteś?" htmlFor="role">
                      <Select id="role" {...form.register('role')}>
                        <option>Nauczyciel</option>
                        <option>Dyrektor szkoły</option>
                        <option>Rodzic / opiekun</option>
                        <option>Partner naukowy</option>
                        <option>Inna osoba</option>
                      </Select>
                    </Field>
                    <Field label="Temat" htmlFor="topic">
                      <Select id="topic" {...form.register('topic')}>
                        <option>Program pilotażowy</option>
                        <option>Panel nauczyciela</option>
                        <option>Materiały dydaktyczne</option>
                        <option>Współpraca naukowa</option>
                        <option>Inne</option>
                      </Select>
                    </Field>
                    <Field label="Wiadomość" htmlFor="message" error={form.formState.errors.message?.message} className="sm:col-span-2">
                      <Textarea
                        id="message"
                        placeholder="Opisz sprawę, placówkę i planowany termin, jeśli dotyczy…"
                        rows={6}
                        {...form.register('message')}
                        aria-invalid={Boolean(form.formState.errors.message)}
                      />
                    </Field>
                  </div>
                  <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-3.5 w-3.5 rounded border-border text-primary focus:ring-primary"
                      {...form.register('consent')}
                    />
                    <span className="text-[10px] leading-4 text-muted-foreground">
                      Rozumiem, że to formularz demonstracyjny i wiadomość nie zostanie wysłana.
                    </span>
                  </label>
                  {form.formState.errors.consent ? (
                    <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400" role="alert">
                      {form.formState.errors.consent.message}
                    </p>
                  ) : null}
                  <div className="mt-5 flex justify-end">
                    <Button type="submit" size="lg" disabled={sending}>
                      {sending ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="h-4 w-4" />}
                      {sending ? 'Przygotowuję…' : 'Wyślij wiadomość (demo)'}
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Najczęstsze pytania</h2>
              <div className="mt-3 divide-y divide-border">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-medium">
                      {faq.question}
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-[11px] leading-5 text-muted-foreground">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Kontakt bezpośredni</p>
              <div className="mt-3 space-y-3">
                <a href="mailto:kontakt@numerabble.edu.pl" className="flex items-start gap-3 rounded-lg border border-border p-3 transition hover:border-primary-200 hover:bg-muted/30">
                  <Mail className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[11px] font-semibold">E-mail</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">kontakt@numerabble.edu.pl</p>
                  </div>
                </a>
                <a href="tel:+48512373711" className="flex items-start gap-3 rounded-lg border border-border p-3 transition hover:border-primary-200 hover:bg-muted/30">
                  <Phone className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[11px] font-semibold">Telefon</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">512 373 711</p>
                  </div>
                </a>
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <Clock3 className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[11px] font-semibold">Dni robocze</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">9:00–16:00 · odpowiedź zwykle do 2 dni</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-[11px] font-semibold">Program pilotażowy</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Szkoły podstawowe i licea w całej Polsce</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-primary-100 bg-primary-50/40 p-5 dark:border-primary-900 dark:bg-primary-900/20">
              <Handshake className="h-4 w-4 text-primary" />
              <p className="mt-2 text-[11px] font-semibold">Partnerstwo naukowe</p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                Interesuje Cię rzetelna ewaluacja pilotażu? Opisz obszar badawczy i proponowaną formę
                współpracy.
              </p>
            </Card>

            <Card className="p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                Minimalizacja danych
              </p>
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                Formularz nie zapisuje danych. Nie przesyłaj danych uczniów ani informacji wrażliwych.
              </p>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}