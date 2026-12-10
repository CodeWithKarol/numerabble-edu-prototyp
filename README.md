# NUMERABBLE EDU — prototyp portalu pilotażowego 2027

Funkcjonalny prototyp portalu edukacyjnego NUMERABBLE EDU: interaktywna plansza 15×15, panel nauczyciela, telemetria demonstracyjna, zarządzanie klasami i sesjami oraz raportowanie.

Projekt jest **prototypem demonstracyjnym**, a nie produkcyjnym wdrożeniem. Wszystkie dane placówek, klas, sesji i wyników są fikcyjne. Nie zawiera rzeczywistych danych uczniów.

## Uruchomienie

```bash
npm install
npm run dev
```

Aplikacja startuje pod adresem `http://localhost:5173`.

Build produkcyjny:

```bash
npm run build
npm run preview
```

## Najważniejsze założenia

- interfejs w języku polskim,
- brak obowiązkowych kont uczniów,
- dane lokalne w `localStorage`,
- expressowy, uproszczony silnik planszy zamiast pełnego silnika NUMERABBLE,
- jawny rozdział danych demonstracyjnych od zdarzeń z bieżącej rozgrywki,
- brak zewnętrznych, płatnych API i kluczy.

## Ścieżka prezentacji (5 minut)

1. Wejdź na `/` — plansza jest widoczna od razu.
2. Wybierz kafelek **2**, następnie pole **G9**; powtórz dla `×` → H9, `3` → I9, `=` → J9, `6` → K9. Zatwierdź ruch: `2 × 3 = 6`.
3. Otwórz `/logowanie` i kliknij **Otwórz demo panelu nauczyciela**.
4. W **Moje klasy** dodaj klasę (np. `8D`), skopiuj kod lub pokaż QR.
5. W **Sesje treningowe** utwórz sesję i kliknij **Rozpocznij**. Kod dołączenia pojawi się na karcie sesji.
6. Otwórz `/dolacz`, wpisz kod sesji (lub użyj kodu demonstracyjnego z ekranu).
7. Wejdź do gry i zatwierdź równanie.
8. W panelu otwórz **Telemetrię** → **Bieżąca rozgrywka**; kliknij wiersz, by zobaczyć pełną strukturę zdarzenia.
9. Przełącz źródło danych na **Bieżąca** w nagłówku panelu, aby zobaczyć dashboard oparty na zdarzeniach rozgrywki.
10. W **Sesjach** zakończ sesję — statystyki zostaną zapisane.
11. Otwórz **Raporty** → wybierz klasę lub sesję → **Generuj raport**.
12. Wyeksportuj CSV, wydrukuj raport lub zapisz PDF. Druga zakładka to **Investor One-Pager**.

Kod klasy z danych demo: `NUM-6A-2027`. Kod sesji pojawia się po utworzeniu i rozpoczęciu sesji w panelu. Dwa przykładowe kody mogą też pochodzić z zaplanowanych sesji demonstracyjnych, ale dołączenie wymaga ich wcześniejszego uruchomienia.

## Trasy

### Publiczne

- `/` — strona główna z interaktywną planszą
- `/gra` — pełny widok rozgrywki
- `/jak-grac` — zasady i ograniczenia demonstratora
- `/dla-szkol` — program pilotażowy i formularz zgłoszenia
- `/materialy` — biblioteka materiałów
- `/o-projekcie` — cele i koncepcja edukacyjna
- `/kontakt` — kontakt
- `/logowanie` — role demonstracyjne i logowanie demo
- `/dolacz` — dołączenie kodem klasy/sesji
- `/prywatnosc`, `/regulamin`, `/dostepnosc` — informacje prawne
- `/panel/*` — panel nauczyciela (z bramą dostępu demonstracyjnego)

### Panel nauczyciela

- `/panel` — dashboard KPI i wykresy
- `/panel/klasy` — klasy, kody, QR, archiwum, historia
- `/panel/sesje` — tworzenie, start, zakończenie sesji
- `/panel/telemetria` — filtrowana tabela zdarzeń demo/live
- `/panel/raporty` — raport klasowy/sesyjny, CSV, druk, one-pager
- `/panel/materialy` — biblioteka nauczyciela
- `/panel/ustawienia` — profil, motyw, dane, prywatność

## Architektura

```
src/
  components/
    game/         GameBoard, TileRack, GamePanel, GameFeedback, ModeSelector
    panel/        PanelLayout, KpiWidget, charts
    materials/    MaterialLibrary
    layout/       SiteHeader, SiteFooter, PublicLayout, BrandLogo
    ui/           przyciski, karty, pola, dialog, badge, tabs, switch…
  context/
    AuthContext, DataContext, GameContext, ThemeContext,
    PanelFilterContext, ToastContext
  data/
    demo.ts       deterministyczne dane pilotażu i generator telemetrii demo
    live.ts       metryki z lokalnych zdarzeń bieżącej rozgrywki
    materials.ts  treści materiałów dydaktycznych
  game/
    engine.ts     plansza, walidacja równań, Wielki Joker, punktacja demo
  pages/          widoki publiczne i panelu
  services/
    telemetry.ts  modularna warstwa TelemetryService (localStorage)
  types/
    index.ts      School, Teacher, Classroom, TrainingSession,
                  GameSession, TelemetryEvent, EquationAttempt, ClassReport
```

### Warstwa gier

`GameBoard` jest niezależny od panelu. Silnik demonstratora mieści się w `game/engine.ts` i może zostać zastąpiony integracją z oryginalnym silnikiem NUMERABBLE. Walidacja obsługuje:

- równania poziome i pionowe,
- liczby wielocyfrowe,
- kolejność działań,
- dzielenie bez reszty,
- operacje na zerze,
- zapis odwrócony (wynik po lewej),
- Wielki Joker H8 w uproszczonej formie,
- pola premiowe ×5, ×10, ×20.

### Telemetria

`TelemetryService` zapisuje zdarzenia w `localStorage` i emituje zmianę przez `CustomEvent`. Typy zdarzeń: `session_started`, `session_completed`, `game_started`, `game_completed`, `tile_placed`, `tile_removed`, `move_submitted`, `equation_validated`, `equation_correct`, `equation_incorrect`, `operation_order_error`, `division_remainder_error`, `invalid_zero_operation`, `reversed_equation_submitted`, `move_passed`, `tiles_exchanged`.

Zdarzenia zawierają m.in. czas, szkołę, klasę, sesję, stanowisko, równanie, poprawność, kategorię błędu, czas ruchu, operatory, tryb i liczbę cofniętych kafelków.

Dane demonstracyjne są generowane oddzielnie i nigdy nie są mieszane z zapisem live. Interfejs pozwala przełączać źródło i filtrować zdarzenia.

**Integracja xAPI/LRS nie została wdrożona.** Warstwa jest przygotowana do dodania adaptera, ale prototyp nie deklaruje zgodności ze standardem xAPI.

### Metody KPI

- **Liczba równań** — suma unikalnych, zatwierdzonych poprawnych równań; w demo suma poprawnych równań z sesji.
- **Poprawność kolejności działań** — poprawne próby wymagające hierarchii działań / wszystkie takie próby.
- **Średni czas konstrukcji** — średnia czasu poprawnych ruchów ważona liczbą równań.
- **Udział równań odwróconych** — poprawne równania z wynikiem po lewej / wszystkie poprawne.
- **Zakończone sesje** — liczba sesji ze statusem zakończona.
- **Ukończenie pilotażu** — klasy z pełnym cyklem 5 rund / klasy w zakresie.

Brak danych jest pokazywany jako **„Brak danych”**, a nie sztuczne 0%.

## Dane demonstracyjne

- 4 fikcyjne placówki: `SP-01`, `SP-02`, `LO-01`, `LO-02`,
- 8 klas, 200 uczniów orientacyjnie,
- 40 zakończonych sesji + 2 zaplanowane,
- 4 850 poprawnych równań łącznie,
- start → finał: kolejność działań 64% → 89%, średni czas 98 s → 54 s, równania odwrócone 11% → 42%,
- 4/4 placówki z pełnym cyklem.

Wszystkie wartości są **przykładowe** i nie stanowią rzeczywistych wyników pilotażu ani dowodu skuteczności dydaktycznej.

Reset danych: **Panel → Ustawienia → Dane demonstratora → Resetuj demo**. Można też usunąć klucze `numerabble.edu.*` w `localStorage`.

## Ograniczenia

- Uproszczony walidator i punktacja demonstratora — nie jest to pełny silnik NUMERABBLE.
- Brak backendu, autoryzacji produkcyjnej i wielodostępności.
- Brak xAPI/LRS, integracji z Librusem/Vulcanem i płatności.
- Brak pełnego multiplayera online i adaptacyjnego AI.
- Brak audytu WCAG 2.1 AA — zaimplementowano dobre praktyki, ale nie deklarujemy pełnej zgodności.
- Formularze szkół i kontaktu nie wysyłają danych.
- Wszystkie dane są lokalne dla przeglądarki.

## Dostępność

- widoczne stany fokus,
- nawigacja klawiaturą po planszy (strzałki, Tab),
- etykiety formularzy i komunikaty błędów,
- przełącznik trybu bez limitu czasu,
- tryb jasny/ciemny,
- ograniczenie animacji (ustawienie i `prefers-reduced-motion`),
- alternatywne tabele/karty dla części danych wykresów.

## Technologie

React 19, TypeScript, Vite, Tailwind CSS, Lucide, Recharts, React Hook Form, Zod, qrcode.react, React Router. Fonty Inter i Manrope są bundlowane lokalnie (`@fontsource-variable`).

## Uwaga o oryginalnym NUMERABBLE

Projekt nie modyfikuje istniejącego kodu źródłowego gry NUMERABBLE. Stanowi osobną warstwę portalu edukacyjnego. Plansza jest celowo odseparowana interfejsem komponentu, aby w przyszłości podłączyć oryginalny silnik bez przebudowy panelu nauczyciela.