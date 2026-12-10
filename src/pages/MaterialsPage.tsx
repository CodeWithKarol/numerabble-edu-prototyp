import { Link } from 'react-router-dom'
import { BookOpen, Download, FileText, GraduationCap, Library, Printer, ShieldCheck } from 'lucide-react'
import { MaterialLibrary } from '../components/materials/MaterialLibrary'
import { Badge, buttonVariants, Card } from '../components/ui'

export function MaterialsPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-card">
        <div className="container-page py-10 sm:py-14">
          <nav aria-label="Ścieżka nawigacji" className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Strona główna</Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">Materiały</span>
          </nav>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Badge variant="default">
                <Library className="h-3 w-3" />
                Biblioteka materiałów
              </Badge>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Materiały dydaktyczne
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Scenariusze, karty pracy, ankiety i dokumenty potrzebne do przeprowadzenia pilotażu.
                Wszystkie materiały mają podgląd treści i można je wydrukować lub zapisać jako PDF.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
                <Printer className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold">13 materiałów</p>
                <p className="text-[10px] text-muted-foreground">7 kategorii · gotowe do druku</p>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/dla-szkol" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <GraduationCap className="h-3.5 w-3.5" />
              Program pilotażowy
            </Link>
            <Link to="/materialy" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <BookOpen className="h-3.5 w-3.5" />
              Wszystkie materiały
            </Link>
            <Link to="/kontakt" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <FileText className="h-3.5 w-3.5" />
              Zapytaj o materiał
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page py-8 sm:py-10">
        <MaterialLibrary />

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <Card className="p-4">
            <Download className="h-4 w-4 text-primary" />
            <p className="mt-2 text-[11px] font-semibold">Pobieranie a wydruk</p>
            <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
              Prototyp nie udostępnia nieistniejących plików. Użyj „Drukuj / zapisz PDF”, aby zachować
              wybrany materiał.
            </p>
          </Card>
          <Card className="p-4">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            <p className="mt-2 text-[11px] font-semibold">Bez danych uczniów</p>
            <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
              Karty pracy i ankiety nie wymagają imion, nazwisk ani adresów e-mail. Wyniki zbierane są
              zbiorczo.
            </p>
          </Card>
          <Card className="p-4">
            <FileText className="h-4 w-4 text-gold-600" />
            <p className="mt-2 text-[11px] font-semibold">Do weryfikacji przez szkołę</p>
            <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
              Dokumenty organizacyjne i informacja o danych mają charakter roboczy. Wymagają akceptacji
              placówki przed użyciem.
            </p>
          </Card>
        </div>
      </div>

      <section className="border-t border-border bg-muted/30 py-10">
        <div className="container-page flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold">Brakuje materiału, którego potrzebujesz?</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Napisz, czego szukasz — uwzględnimy to w kolejnej wersji biblioteki.
            </p>
          </div>
          <Link to="/kontakt" className={buttonVariants({ size: 'md' })}>
            Napisz do nas
          </Link>
        </div>
      </section>
    </div>
  )
}