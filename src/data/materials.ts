export type MaterialCategory =
  | 'Master Class'
  | 'Start pilotażu'
  | 'Scenariusze zajęć'
  | 'Materiały dla uczniów'
  | 'Ewaluacja'
  | 'Dokumenty i zgody'
  | 'Wzory i certyfikaty'

export interface MaterialSection {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  note?: string
}

export interface Material {
  id: string
  title: string
  category: MaterialCategory
  format: string
  description: string
  audience: string
  duration?: string
  updated: string
  sections: MaterialSection[]
  demoNote?: string
}

export const materialCategories: MaterialCategory[] = [
  'Master Class',
  'Start pilotażu',
  'Scenariusze zajęć',
  'Materiały dla uczniów',
  'Ewaluacja',
  'Dokumenty i zgody',
  'Wzory i certyfikaty',
]

export const materials: Material[] = [
  {
    id: 'master-class',
    title: 'NUMERABBLE Math Master Class / 4U',
    category: 'Master Class',
    format: 'Moduł online + karta ćwiczeń',
    description:
      'Cztery jednostki wprowadzające w matematykę strategiczną: liczba, działanie, równość i strategia.',
    audience: 'Nauczyciele i klasy IV–VIII oraz LO',
    duration: '4 × 20 min',
    updated: '2026-11-04',
    sections: [
      {
        heading: 'Struktura modułu',
        paragraphs: [
          'Master Class to materiał wprowadzający dla nauczyciela, który chce poprowadzić pierwszą lekcję z NUMERABBLE bez wcześniejszego doświadczenia z grą.',
        ],
        bullets: [
          '4U-1 — Liczba jako materiał: cyfry, liczby wielocyfrowe i wartość miejsca.',
          '4U-2 — Działanie jako decyzja: dobór operatora i konsekwencje kolejności działań.',
          '4U-3 — Równość jako relacja: dlaczego znak „=” nie jest poleceniem „oblicz”.',
          '4U-4 — Strategia: planowanie ruchu, oszczędzanie kafelków i pola premiowe.',
        ],
      },
      {
        heading: 'Jak korzystać',
        paragraphs: [
          'Każda jednostka zawiera krótkie wprowadzenie, jedno ćwiczenie na papierze i jedno zadanie na planszy. Materiał można realizować w całości lub wybrać pojedyncze moduły jako rozgrzewkę.',
        ],
        note: 'Wersja robocza materiału. Treść została przygotowana na potrzeby prototypu pilotażu.',
      },
    ],
    demoNote: 'Moduł demonstracyjny. Pełne materiały zostaną udostępnione uczestnikom pilotażu.',
  },
  {
    id: 'instrukcja-start',
    title: 'Instrukcja rozpoczęcia pilotażu',
    category: 'Start pilotażu',
    format: 'Dokument online (4 strony)',
    description:
      'Krok po kroku: od utworzenia klasy i sesji do pierwszego raportu. Bez instalacji i kont uczniów.',
    audience: 'Nauczyciel-koordynator',
    duration: '10 min lektury',
    updated: '2026-11-02',
    sections: [
      {
        heading: 'Przed pierwszym spotkaniem',
        bullets: [
          'Ustal salę i stanowiska z dostępem do przeglądarki oraz internetu.',
          'Zdecyduj, czy pracujesz w trybie indywidualnym, czy w parach.',
          'Przygotuj rzutnik, jeśli chcesz wspólnie omówić planszę i zasady.',
          'Sprawdź, czy w klasie nie ma uczniów wymagających indywidualnego wsparcia przy obsłudze przeglądarki.',
        ],
      },
      {
        heading: 'W panelu nauczyciela',
        bullets: [
          'Wejdź w „Moje klasy” i dodaj klasę: nazwę, poziom i orientacyjną liczebność.',
          'Skopiuj wygenerowany kod klasy lub pokaż kod QR.',
          'Utwórz sesję treningową: wybierz klasę, datę, cel i czas trwania.',
          'Rozpocznij sesję. Kod dołączenia będzie widoczny na ekranie sesji.',
          'Po zajęciach zakończ sesję i otwórz raport zbiorczy.',
        ],
      },
      {
        heading: 'Uczniowie',
        paragraphs: [
          'Uczniowie wchodzą na stronę „Dołącz do sesji”, wpisują kod i podają wyłącznie tymczasowy identyfikator stanowiska. Nie podają imion, nazwisk ani adresów e-mail.',
        ],
        note: 'W prototypie wszystkie dane są lokalne i demonstracyjne. Zapis nie jest wysyłany na serwer.',
      },
      {
        heading: 'Po sesji',
        bullets: [
          'Sprawdź liczbę prób, poprawność i średni czas konstrukcji.',
          'Zajrzyj do struktury błędów: kolejność działań, dzielenie z resztą, operacje na zerze.',
          'Zapisz krótki komentarz w raporcie — to on nadaje danym kontekst.',
        ],
      },
    ],
  },
  {
    id: 'scenariusz-lekcja',
    title: 'Scenariusz lekcji pokazowej — 45 minut',
    category: 'Scenariusze zajęć',
    format: 'Scenariusz do druku',
    description:
      'Gotowy plan lekcji z rozgrzewką, demonstracją, praktyką na planszy i omówieniem błędów.',
    audience: 'Klasy IV–VIII i LO',
    duration: '45 min',
    updated: '2026-11-03',
    sections: [
      {
        heading: 'Cele lekcji',
        bullets: [
          'Uczeń wyjaśnia, czym różni się konstruowanie równania od wyboru gotowej odpowiedzi.',
          'Uczeń stosuje kolejność działań podczas budowania równania.',
          'Uczeń rozpoznaje, że znak równości opisuje relację, a nie tylko wynik.',
        ],
      },
      {
        heading: 'Przebieg',
        bullets: [
          '0–5 min — Wejście: pytanie „Co może znaczyć 24 = 6 × 4?” i krótka dyskusja.',
          '5–10 min — Zasady: plansza, stojak, pola premiowe, H8 i pojęcie wirtualnych nawiasów.',
          '10–20 min — Demonstracja: nauczyciel układa jedno równanie, uczniowie przewidują wynik.',
          '20–35 min — Praktyka: uczniowie w parach lub indywidualnie budują 2–3 równania.',
          '35–42 min — Omówienie: najczęstszy błąd, poprawa jednego równania, zapis odwrócony.',
          '42–45 min — Zamknięcie: krótka mikroankieta i informacja o kolejnej sesji.',
        ],
      },
      {
        heading: 'Materiały',
        bullets: [
          'Plansza NUMERABBLE w przeglądarce lub na rzutniku.',
          'Karta pracy ucznia (opcjonalnie, dla klas bez 1:1).',
          'Kod sesji lub kod klasy do dołączenia.',
        ],
      },
      {
        heading: 'Wskazówki dla nauczyciela',
        paragraphs: [
          'Nie poprawiaj od razu każdego błędu. Poproś ucznia o sprawdzenie obu stron znaku „=”. Jeżeli pojawia się błąd kolejności działań, zapisz działanie i wspólnie zaznacz wirtualne nawiasy.',
        ],
        note: 'Scenariusz zakłada 45 minut. W wersji 10–15 minut wybierz punkty 10–20 i 20–30.',
      },
    ],
  },
  {
    id: 'scenariusz-rozgrzewka',
    title: 'Scenariusz rozgrzewki matematycznej — 10–15 minut',
    category: 'Scenariusze zajęć',
    format: 'Scenariusz do druku',
    description:
      'Krótka sesja na początek lub koniec lekcji. Jeden cel dydaktyczny i jeden wyraźny wniosek.',
    audience: 'Klasy IV–VIII i LO',
    duration: '10–15 min',
    updated: '2026-11-03',
    sections: [
      {
        heading: 'Wariant 10 minut',
        bullets: [
          '1 min — Wybór jednego celu: kolejność działań albo dzielenie bez reszty.',
          '2 min — Przypomnienie zasady na jednym przykładzie.',
          '5 min — Sesja na planszy: minimum dwa ruchy na stanowisko.',
          '2 min — Omówienie jednego błędu i jednego dobrego rozwiązania.',
        ],
      },
      {
        heading: 'Wariant 15 minut',
        bullets: [
          '2 min — Rozmowa o strategii: kiedy oszczędzać operator, kiedy użyć pola premiowego.',
          '8 min — Sesja na planszy z celem „równania odwrócone”.',
          '5 min — Porównanie dwóch równań uczniów i wspólne sprawdzenie.',
        ],
      },
      {
        heading: 'Po sesji',
        paragraphs: [
          'Zakończ sesję w panelu i sprawdź, czy wybrany cel rzeczywiście dominuje w danych. Jeżeli nie, zmień cel kolejnej rozgrzewki.',
        ],
        note: 'To materiał demonstracyjny. Nie zastępuje podstawy programowej ani planu wychowawczego.',
      },
    ],
  },
  {
    id: 'karta-pracy',
    title: 'Karta pracy ucznia',
    category: 'Materiały dla uczniów',
    format: 'Karta do druku (A4)',
    description:
      'Ćwiczenia offline wspierające grę: budowanie równań, zapis odwrócony i analiza błędu.',
    audience: 'Uczniowie',
    duration: '15 min',
    updated: '2026-11-04',
    sections: [
      {
        heading: 'Zadanie 1 — Zbuduj równanie',
        paragraphs: [
          'Ułóż poprawne równanie z liczb 2, 3, 4, 6 i operatorów +, ×. Użyj co najmniej trzech liczb. Zapisz działanie i sprawdź obie strony.',
        ],
      },
      {
        heading: 'Zadanie 2 — Odwróć zapis',
        paragraphs: [
          'Zapisz to samo równanie tak, aby wynik znalazł się po lewej stronie znaku „=”. Wyjaśnij, dlaczego oba zapisy są poprawne.',
        ],
      },
      {
        heading: 'Zadanie 3 — Znajdź błąd',
        paragraphs: [
          'Uczeń otrzymuje zapis: 4 + 2 × 5 = 30. Wskaż błąd, zapisz poprawną kolejność działań i wynik.',
        ],
      },
      {
        heading: 'Zadanie 4 — Dzielenie bez reszty',
        paragraphs: [
          'Wskaż pary liczb, które można podzielić bez reszty: 24 i 6, 17 i 5, 36 i 9, 14 i 4. Zapisz poprawne działania.',
        ],
      },
      {
        heading: 'Miejsce na notatki',
        paragraphs: ['Uwagi nauczyciela: ________________________________________________'],
        note: 'Karta nie zawiera danych osobowych. Nie wpisuj imienia ani nazwiska ucznia.',
      },
    ],
  },
  {
    id: 'regulamin-turniej',
    title: 'Regulamin mini-turnieju',
    category: 'Scenariusze zajęć',
    format: 'Regulamin do druku',
    description:
      'Zasady klasowego mini-turnieju: czas, fair play, punktacja demonstracyjna i prywatność.',
    audience: 'Nauczyciel i uczniowie',
    updated: '2026-11-05',
    sections: [
      {
        heading: 'Format',
        bullets: [
          'Turniej odbywa się w obrębie jednej klasy lub grupy.',
          'Każda rozgrywka trwa maksymalnie 3 minuty na ruch.',
          'Uczniowie grają indywidualnie lub w parach, zgodnie z decyzją nauczyciela.',
          'Liczba rund jest ustalana przed rozpoczęciem i nie zmienia się w trakcie.',
        ],
      },
      {
        heading: 'Zasady rozgrywki',
        bullets: [
          'Obowiązuje jeden znak równości w równaniu.',
          'Dzielenie musi być bez reszty; mnożenie i dzielenie przez zero są niedozwolone.',
          'Nowe kafelki muszą łączyć się z układem na planszy.',
          'Niedozwolone jest korzystanie z kalkulatora i brudnopisu.',
          'Decyzja nauczyciela w sprawie spornego ruchu jest ostateczna.',
        ],
      },
      {
        heading: 'Punktacja i wyniki',
        paragraphs: [
          'W prototypie stosowana jest punktacja demonstratora opisana w zasadach gry. Turniej nie publikuje indywidualnych rankingów poza klasą. Nauczyciel może pokazać wyłącznie wyniki zbiorcze.',
        ],
      },
      {
        heading: 'Fair play i prywatność',
        bullets: [
          'Nie udostępniaj kodów sesji osobom spoza klasy.',
          'Nie wpisuj imion i nazwisk uczniów w polach opisowych.',
          'Zgłoś nauczycielowi problem techniczny zamiast powtarzać ruch w innej sesji.',
        ],
        note: 'Wzór demonstracyjny. Przed użyciem w szkole wymaga dostosowania do regulaminu placówki.',
      },
    ],
  },
  {
    id: 'ankieta-nauczyciela',
    title: 'Ankieta ewaluacyjna nauczyciela',
    category: 'Ewaluacja',
    format: 'Ankieta online / do druku',
    description:
      'Krótka ewaluacja po pilocie: organizacja, materiały, panel, postrzegana użyteczność i bariery.',
    audience: 'Nauczyciel-koordynator',
    duration: '7 min',
    updated: '2026-11-06',
    sections: [
      {
        heading: 'Część A — Organizacja',
        bullets: [
          'Czy przygotowanie pierwszej sesji zajęło mniej niż 15 minut? (tak / nie / trudno powiedzieć)',
          'Które elementy wymagały najwięcej czasu? (pole otwarte)',
          'Czy harmonogram 7 dni był realny dla szkoły? (skala 1–5)',
        ],
      },
      {
        heading: 'Część B — Użyteczność',
        bullets: [
          'Czy panel pozwalał szybko znaleźć potrzebne dane? (1–5)',
          'Czy raport końcowy był zrozumiały bez dodatkowego szkolenia? (1–5)',
          'Które wskaźniki były najbardziej przydatne w rozmowie z klasą? (wybór wielu)',
        ],
      },
      {
        heading: 'Część C — Otwarte',
        bullets: [
          'Co było najbardziej wartościowe dla uczniów?',
          'Co utrudniało prowadzenie zajęć?',
          'Czy poleciłbyś pilotaż innej szkole? Dlaczego?',
        ],
        note: 'Ankieta nie zbiera danych uczniów. Wyniki są agregowane zbiorczo i nie służą do oceny nauczyciela.',
      },
    ],
  },
  {
    id: 'mikroankieta-ucznia',
    title: 'Mikroankieta ucznia',
    category: 'Ewaluacja',
    format: 'Ankieta anonimowa',
    description: 'Pięć krótkich pytań o grę, zrozumienie zasad i poczucie trudności. Bez danych osobowych.',
    audience: 'Uczniowie',
    duration: '2 min',
    updated: '2026-11-06',
    sections: [
      {
        heading: 'Pytania',
        bullets: [
          'Czy zasady gry były dla Ciebie zrozumiałe? (tak / raczej tak / raczej nie / nie)',
          'Które działanie było najtrudniejsze? (kolejność działań / dzielenie / budowanie równania / żadne)',
          'Czy gra pomogła Ci zauważyć błędy we własnych obliczeniach? (1–5)',
          'Co było najbardziej interesujące? (pole otwarte)',
          'Co można poprawić? (pole otwarte)',
        ],
      },
      {
        heading: 'Zasady wypełniania',
        paragraphs: [
          'Ankieta jest anonimowa. Nie wpisuj imienia, nazwiska, adresu e-mail ani nazwy klasy, jeżeli nie jest to wymagane przez szkołę. Nauczyciel zbiera odpowiedzi zbiorczo.',
        ],
        note: 'Wzór demonstracyjny. Szkoła powinna poinformować uczniów o celu ankiety i sposobie wykorzystania wyników.',
      },
    ],
  },
  {
    id: 'karta-zgloszenia',
    title: 'Karta zgłoszeniowa szkoły',
    category: 'Dokumenty i zgody',
    format: 'Formularz online',
    description:
      'Zakres danych potrzebnych do zgłoszenia placówki: koordynator, typ szkoły, klasy, infrastruktura.',
    audience: 'Dyrektor / koordynator',
    updated: '2026-11-06',
    sections: [
      {
        heading: 'Pola formularza',
        bullets: [
          'Nazwa placówki, miejscowość, typ szkoły.',
          'Imię i nazwisko koordynatora, służbowy e-mail, telefon.',
          'Orientacyjna liczba klas i planowany czas pilotażu.',
          'Dostępna infrastruktura i dodatkowe informacje.',
        ],
      },
      {
        heading: 'Czego nie zbieramy',
        bullets: [
          'Danych uczniów (imion, nazwisk, e-maili, numerów).',
          'Dzienników lekcyjnych i ocen.',
          'Danych wrażliwych ani informacji o stanie zdrowia.',
        ],
      },
      {
        heading: 'W prototypie',
        paragraphs: [
          'Formularz jest w pełni walidowany, ale nie wysyła danych na serwer. Po poprawnym wypełnieniu wyświetla podsumowanie i wyraźną informację o charakterze demonstracyjnym.',
        ],
        note: 'Wzór karty do weryfikacji przez szkołę i zespół prawny przed wdrożeniem.',
      },
    ],
  },
  {
    id: 'harmonogram',
    title: 'Harmonogram pilotażu',
    category: 'Start pilotażu',
    format: 'Plan 7–14 dni',
    description:
      'Ramy czasowe pilotażu z podziałem na przygotowanie, lekcję pokazową, treningi, turniej i raport.',
    audience: 'Koordynator i dyrekcja',
    updated: '2026-11-05',
    sections: [
      {
        heading: 'Wariant 7-dniowy',
        bullets: [
          'Dzień 1 — przygotowanie techniczne i odprawa (20–30 min).',
          'Dzień 2 — lekcja pokazowa 45 min.',
          'Dni 3–4 — dwie sesje utrwalające po 10–15 min.',
          'Dzień 5 — mini-turniej klasowy.',
          'Dzień 6 — ankiety ewaluacyjne (2–7 min).',
          'Dzień 7 — raport, rozmowa podsumowująca, decyzja o rozszerzeniu.',
        ],
      },
      {
        heading: 'Wariant 14-dniowy',
        paragraphs: [
          'Po dniu 7 można dodać do pięciu krótkich sesji utrwalających oraz drugi mini-turniej. Zalecane jest zachowanie co najmniej jednego dnia przerwy między sesjami, aby nauczyciel mógł omówić wyniki z klasą.',
        ],
      },
      {
        heading: 'Odpowiedzialność',
        bullets: [
          'Szkoła: sale, dostęp do internetu, nauczyciel-koordynator.',
          'Nauczyciel: prowadzenie sesji, krótki komentarz do raportu.',
          'Zespół NUMERABBLE EDU: dostęp demonstracyjny, materiały, wsparcie organizacyjne.',
        ],
        note: 'Terminy są elastyczne. Prototyp nie wymaga instalacji ani integracji z dziennikiem elektronicznym.',
      },
    ],
  },
  {
    id: 'ochrona-danych',
    title: 'Informacja o ochronie danych',
    category: 'Dokumenty i zgody',
    format: 'Dokument informacyjny (wzór)',
    description:
      'Jakie dane zbiera demonstrator, w jakim celu i jak są ograniczane. Wzór do weryfikacji prawnej.',
    audience: 'Dyrekcja, nauczyciel, rodzice',
    updated: '2026-11-07',
    sections: [
      {
        heading: 'Zakres danych w pilocie',
        bullets: [
          'Kod szkoły, klasy i sesji.',
          'Tymczasowy identyfikator stanowiska, np. ST-07.',
          'Zdarzenia rozgrywki: typ ruchu, równanie, poprawność, kategoria błędu, czas ruchu.',
          'Zbiorcze wskaźniki i komentarz nauczyciela.',
        ],
      },
      {
        heading: 'Czego nie zbieramy',
        bullets: [
          'Imion, nazwisk i adresów e-mail uczniów.',
          'Danych biometrycznych, zdrowotnych i lokalizacyjnych.',
          'Treści czatu między uczniami — czat nie istnieje w prototypie.',
        ],
      },
      {
        heading: 'Zasady minimalizacji',
        paragraphs: [
          'Rozgrywki są identyfikowane kodem klasy, identyfikatorem sesji i tymczasowym identyfikatorem stanowiska. Panel prezentuje dane zbiorcze. Dostęp do danych poszczególnych szkół powinien być rozdzielony.',
        ],
      },
      {
        heading: 'Ważne zastrzeżenie',
        paragraphs: [
          'To dokument roboczy dla prototypu, a nie gotowa polityka prywatności. Stosowanie kodów nie zwalnia automatycznie operatora ani szkoły z obowiązków wynikających z RODO. Zakres danych, podstawy prawne, okres retencji i role administratorów wymagają odrębnej weryfikacji prawnej przed wdrożeniem.',
        ],
        note: 'W prototypie dane demonstracyjne są przechowywane lokalnie w przeglądarce i można je wyczyścić w ustawieniach.',
      },
    ],
  },
  {
    id: 'zaswiadczenie-nauczyciel',
    title: 'Wzór zaświadczenia dla nauczyciela',
    category: 'Wzory i certyfikaty',
    format: 'Wzór do druku',
    description:
      'Szablon zaświadczenia dla nauczyciela-koordynatora z miejscem na dane placówki, okres i podpis.',
    audience: 'Nauczyciel-koordynator',
    updated: '2026-11-07',
    sections: [
      {
        heading: 'Treść wzoru',
        paragraphs: [
          'Zaświadczenie potwierdza udział nauczyciela w charakterze koordynatora pilotażowego programu NUMERABBLE EDU 2027 w placówce [nazwa szkoły] w okresie [data od] – [data do].',
        ],
        bullets: [
          'Imię i nazwisko nauczyciela: ____________________',
          'Nazwa placówki: ____________________',
          'Liczba przeprowadzonych sesji: ____________________',
          'Zakres działań: przygotowanie klas, prowadzenie sesji, analiza raportu.',
          'Miejsce i data wystawienia: ____________________',
          'Podpis organizatora: ____________________',
        ],
        note: 'Wzór demonstracyjny. Nie jest dokumentem urzędowym. Przed użyciem wymaga uzupełnienia danych i akceptacji organizatora.',
      },
    ],
  },
  {
    id: 'certyfikat-szkoly',
    title: 'Wzór certyfikatu uczestnictwa szkoły',
    category: 'Wzory i certyfikaty',
    format: 'Wzór do druku',
    description:
      'Certyfikat dla placówki potwierdzający udział w pilotażu, z miejscem na nazwę szkoły i okres.',
    audience: 'Placówka',
    updated: '2026-11-07',
    sections: [
      {
        heading: 'Treść wzoru',
        paragraphs: [
          'Certyfikat uczestnictwa w programie pilotażowym NUMERABBLE EDU 2027 dla [nazwa placówki] za udział w cyklu [liczba] sesji treningowych w okresie [data od] – [data do].',
        ],
        bullets: [
          'Nazwa placówki: ____________________',
          'Miejscowość: ____________________',
          'Liczba klas objętych pilotażem: ____________________',
          'Liczba sesji: ____________________',
          'Data wystawienia: ____________________',
          'Podpis organizatora: ____________________',
        ],
        note: 'Wzór demonstracyjny. Certyfikat nie stanowi potwierdzenia wyników dydaktycznych ani akredytacji.',
      },
    ],
  },
]

export const materialIcons: Record<MaterialCategory, string> = {
  'Master Class': 'sparkles',
  'Start pilotażu': 'rocket',
  'Scenariusze zajęć': 'book',
  'Materiały dla uczniów': 'pencil',
  Ewaluacja: 'clipboard',
  'Dokumenty i zgody': 'shield',
  'Wzory i certyfikaty': 'award',
}

export function getMaterial(id: string) {
  return materials.find((material) => material.id === id)
}