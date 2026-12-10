import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, FileText, GraduationCap, Printer, Sparkles } from 'lucide-react'
import { MaterialLibrary } from '../../components/materials/MaterialLibrary'
import { Badge, Card, buttonVariants } from '../../components/ui'

export function PanelMaterialsPage() {
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Materiały dydaktyczne</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Biblioteka nauczyciela</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Scenariusze, karty pracy, ankiety i dokumenty pilotażu. Podgląd treści, kopiowanie i wydruk / PDF.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/materialy" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            <BookOpen className="h-3.5 w-3.5" />
            Widok publiczny
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        {[
          { icon: GraduationCap, title: 'Lekcja pokazowa', text: 'Scenariusz 45 minut z gotowymi punktami i pytaniami.', link: 'scenariusz-lekcja' },
          { icon: Sparkles, title: 'Rozgrzewka 10–15 min', text: 'Krótka sesja z jednym celem dydaktycznym.', link: 'scenariusz-rozgrzewka' },
          { icon: Printer, title: 'Dokumenty pilotażu', text: 'Zgłoszenie, harmonogram, zgody i wzory certyfikatów.', link: 'harmonogram' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className="p-4">
              <div className="flex items-start justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <Badge variant="neutral" className="text-[8px]">gotowe</Badge>
              </div>
              <p className="mt-2.5 text-[11px] font-semibold">{item.title}</p>
              <p className="mt-1 text-[9px] leading-4 text-muted-foreground">{item.text}</p>
            </Card>
          )
        })}
      </div>

      <div className="mt-5">
        <MaterialLibrary embedded />
      </div>

      <Card className="mt-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-4 w-4 text-primary" />
            <div>
              <p className="text-[11px] font-semibold">Wersja demonstracyjna biblioteki</p>
              <p className="mt-0.5 max-w-2xl text-[9px] leading-4 text-muted-foreground">
                Materiały mają realny podgląd treści, ale nie są dołączone jako pliki źródłowe. Użyj opcji
                wydruku, aby zapisać wybrany dokument jako PDF. Nie pobierzesz nieistniejącego załącznika.
              </p>
            </div>
          </div>
          <Link to="/kontakt" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Zgłoś brak materiału
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>
    </div>
  )
}