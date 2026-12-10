import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Mail, ShieldCheck } from 'lucide-react'
import { Badge, buttonVariants, Card } from '../components/ui'

interface LegalContent {
  eyebrow: string
  title: string
  intro: string
  updated: string
  sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[]
}

const privacy: LegalContent = {
  eyebrow: 'Informacje prawne',
  title: 'Ochrona danych',
  intro:
    'Ta strona opisuje zakres danych w prototypie NUMERABBLE EDU oraz zasady minimalizacji. Nie jest gotową polityką prywatności ani deklaracją zgodności z RODO.',
  updated: '10 grudnia 2026',
  sections: [
    {
      heading: 'Charakter prototypu',
      paragraphs: [
        'Portal jest wersją demonstracyjną przygotowywaną na potrzeby pilotażu. Dane demonstracyjne, klasy, sesje i zdarzenia bieżącej rozgrywki są przechowywane lokalnie w przeglądarce (localStorage). Nie są wysyłane do backendu ani zewnętrznego Learning Record Store.',
        'W docelowym wdrożeniu administrator danych, podstawa prawna, okres retencji i podmioty przetwarzające wymagają odrębnego ustalenia i weryfikacji prawnej.',
      ],
    },
    {
      heading: 'Jakie dane przetwarza demonstrator',
      bullets: [
        'Kod szkoły, klasy i sesji.',
        'Tymczasowy identyfikator stanowiska, np. ST-07.',
        'Zdarzenia rozgrywki: typ ruchu, równanie, poprawność, kategoria błędu, czas konstrukcji, operatory, tryb.',
        'Zbiorcze wskaźniki oraz opcjonalny komentarz nauczyciela.',
        'Dane profilu nauczyciela w wersji demo (fikcyjne imię, e-mail).',
      ],
    },
    {
      heading: 'Czego nie zbieramy',
      bullets: [
        'Imion, nazwisk ani adresów e-mail uczniów.',
        'Dzienników lekcyjnych, ocen i danych wrażliwych.',
        'Lokalizacji, danych biometrycznych i treści czatu — czat nie istnieje w prototypie.',
        'Danych płatniczych.',
      ],
    },
    {
      heading: 'Minimalizacja i separacja',
      paragraphs: [
        'Rozgrywki są identyfikowane kodem klasy, identyfikatorem sesji i tymczasowym identyfikatorem stanowiska. Panel prezentuje dane zbiorcze. W docelowym systemie dostęp do danych poszczególnych szkół powinien być rozdzielony i oparty na rolach.',
        'Stosowanie kodów ułatwia minimalizację, ale nie zwalnia automatycznie operatora ani szkoły z obowiązków wynikających z RODO.',
      ],
    },
    {
      heading: 'Twoje prawa i kontakt',
      paragraphs: [
        'W sprawach dotyczących danych w pilocie napisz na kontakt@numerabble.edu.pl. W wersji demonstracyjnej możesz samodzielnie wyczyścić dane lokalne w panelu: Ustawienia → Dane demonstratora.',
        'Przed wdrożeniem należy przygotować pełną informację o przetwarzaniu, wskazać administratora, podstawy prawne, okres przechowywania i procedurę realizacji praw osób, których dane dotyczą.',
      ],
    },
  ],
}

const terms: LegalContent = {
  eyebrow: 'Informacje prawne',
  title: 'Regulamin',
  intro:
    'Zasady korzystania z prototypu portalu NUMERABBLE EDU. Dokument ma charakter demonstracyjny i nie stanowi oferty handlowej.',
  updated: '10 grudnia 2026',
  sections: [
    {
      heading: 'Przedmiot',
      paragraphs: [
        'Prototyp udostępnia demonstracyjny panel nauczyciela, planszę gry oraz materiały informacyjne. Służy do prezentacji koncepcji produktu i przygotowania pilotażu 2027.',
        'Udział w pilocie jest bezpłatny i wymaga odrębnego zgłoszenia placówki. Samo korzystanie z prototypu nie tworzy umowy o świadczenie usługi.',
      ],
    },
    {
      heading: 'Korzystanie z serwisu',
      bullets: [
        'Nie próbuj uzyskiwać dostępu do danych innych szkół ani obchodzić zabezpieczeń.',
        'Nie udostępniaj kodów sesji osobom spoza klasy.',
        'Nie wprowadzaj danych osobowych uczniów w polach opisowych.',
        'Nie wykorzystuj prototypu do działań niezgodnych z prawem lub dobrem uczestników.',
      ],
    },
    {
      heading: 'Dane i wyniki',
      paragraphs: [
        'Wszystkie wskaźniki w panelu są demonstracyjne lub lokalne. Nie stanowią oficjalnych wyników pilotażu, diagnozy ucznia ani dowodu skuteczności dydaktycznej. Prototyp nie zawiera rzeczywistych danych uczniów.',
      ],
    },
    {
      heading: 'Dostępność i zmiany',
      paragraphs: [
        'Prototyp może być zmieniany, czasowo niedostępny lub zresetowany. Nie gwarantujemy ciągłości działania ani przechowywania danych lokalnych. Przed wdrożeniem produkcyjnym wymagane są umowy, polityki i audyty.',
      ],
    },
    {
      heading: 'Kontakt',
      paragraphs: ['Pytania dotyczące regulaminu i pilotażu: kontakt@numerabble.edu.pl, tel. 512 373 711.'],
    },
  ],
}

const accessibility: LegalContent = {
  eyebrow: 'Informacje prawne',
  title: 'Dostępność',
  intro:
    'Projektujemy portal z myślą o dostępności cyfrowej, docelowo z uwzględnieniem WCAG 2.1 AA. Nie deklarujemy pełnej zgodności bez niezależnego audytu.',
  updated: '10 grudnia 2026',
  sections: [
    {
      heading: 'Zastosowane rozwiązania',
      bullets: [
        'Widoczne stany fokus i obsługa nawigacji klawiaturą, w tym plansza z poruszaniem strzałkami.',
        'Etykiety formularzy, komunikaty błędów i opisy elementów interaktywnych.',
        'Możliwość wyłączenia limitu czasu w rozgrywce.',
        'Tryb jasny i ciemny oraz ograniczenie animacji (ustawienie w panelu i prefers-reduced-motion).',
        'Responsywność widoków i tabele przewijane w poziomie.',
        'Kontrast tekstu projektowany zgodnie z dobrymi praktykami, do weryfikacji w audycie.',
      ],
    },
    {
      heading: 'Znane ograniczenia',
      bullets: [
        'Plansza 15×15 jest gęstym elementem; na małych ekranach może wymagać powiększenia.',
        'Część wykresów ma ograniczoną alternatywę tekstową — dane są dostępne także w tabelach i kartach.',
        'Prototyp nie został poddany audytowi z udziałem osób z niepełnosprawnościami.',
        'Materiały do druku mogą wymagać dodatkowego dostosowania przez szkołę.',
      ],
    },
    {
      heading: 'Zgłaszanie problemów',
      paragraphs: [
        'Jeśli napotkasz barierę, napisz na kontakt@numerabble.edu.pl z opisem strony i używanego narzędzia. W pilocie zbieramy takie zgłoszenia i uwzględniamy je w kolejnych wersjach.',
      ],
    },
  ],
}

export function LegalPage() {
  const location = useLocation()
  const content =
    location.pathname === '/regulamin' ? terms : location.pathname === '/dostepnosc' ? accessibility : privacy

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="container-narrow py-10 sm:py-14">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{content.title}</span>
          </nav>
          <Badge variant="neutral" className="mt-5">{content.eyebrow}</Badge>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{content.title}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{content.intro}</p>
          <p className="mt-2 text-[10px] text-muted-foreground">Ostatnia aktualizacja: {content.updated} · wersja demonstracyjna</p>
        </div>
      </section>

      <div className="container-narrow py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
          <article className="space-y-6">
            {content.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-semibold tracking-tight">{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-2 text-[12px] leading-6 text-muted-foreground">{paragraph}</p>
                ))}
                {section.bullets?.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {section.bullets.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[12px] leading-5 text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <div className="flex items-start gap-3 rounded-lg border border-gold/30 bg-gold-50/50 p-4 dark:border-gold-700/40 dark:bg-gold-700/10">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              <p className="text-[10px] leading-5 text-muted-foreground">
                Dokument demonstracyjny. Przed wdrożeniem w szkole wymaga weryfikacji prawnej i dostosowania do
                polityk placówki. Prototyp nie zawiera rzeczywistych danych uczniów.
              </p>
            </div>
          </article>

          <aside className="space-y-3">
            <Card className="p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                Zasady w skrócie
              </p>
              <ul className="mt-2 space-y-1.5 text-[9px] leading-4 text-muted-foreground">
                <li>• brak kont uczniów,</li>
                <li>• kody klas i sesji,</li>
                <li>• statystyki zbiorcze,</li>
                <li>• brak reklam i czatu,</li>
                <li>• dane lokalne w prototypie.</li>
              </ul>
            </Card>
            <Card className="p-4">
              <p className="text-[10px] font-semibold">Kontakt</p>
              <a href="mailto:kontakt@numerabble.edu.pl" className="mt-2 flex items-center gap-1.5 text-[9px] text-primary hover:underline">
                <Mail className="h-3 w-3" />
                kontakt@numerabble.edu.pl
              </a>
              <Link to="/kontakt" className="mt-3 inline-flex items-center gap-1 text-[9px] font-semibold text-primary">
                Formularz kontaktowy <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>
            <Link to="/" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'w-full' })}>
              <ArrowLeft className="h-3.5 w-3.5" />
              Wróć do portalu
            </Link>
          </aside>
        </div>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background p-6">
      <Card className="max-w-md p-8 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold">Nie znaleziono strony</h1>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Ten adres nie istnieje w prototypie albo został przeniesiony. Wróć na stronę główną lub otwórz panel.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link to="/" className={buttonVariants({ size: 'sm' })}>Strona główna</Link>
          <Link to="/gra" className={buttonVariants({ variant: 'outline', size: 'sm' })}>Otwórz planszę</Link>
          <Link to="/panel" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Panel</Link>
        </div>
      </Card>
    </div>
  )
}