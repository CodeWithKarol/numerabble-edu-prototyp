import { Link } from 'react-router-dom'
import { ArrowUpRight, Mail, Phone, ShieldCheck } from 'lucide-react'
import { BrandMark } from './BrandLogo'
import { Badge } from '../ui'

const productLinks = [
  { to: '/gra', label: 'Graj' },
  { to: '/jak-grac', label: 'Jak grać' },
  { to: '/materialy', label: 'Materiały dydaktyczne' },
  { to: '/panel', label: 'Panel nauczyciela' },
]

const programLinks = [
  { to: '/dla-szkol', label: 'Program pilotażowy' },
  { to: '/dla-szkol#zgloszenie', label: 'Zgłoś szkołę' },
  { to: '/o-projekcie', label: 'Cele edukacyjne' },
  { to: '/kontakt', label: 'Kontakt' },
]

const legalLinks = [
  { to: '/prywatnosc', label: 'Ochrona danych' },
  { to: '/dostepnosc', label: 'Dostępność' },
  { to: '/regulamin', label: 'Regulamin' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-navy text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.7fr_0.8fr_0.8fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label="NUMERABBLE EDU — strona główna">
              <BrandMark className="h-9 w-9" />
              <span>
                <span className="flex items-center gap-1.5 font-display text-base font-extrabold tracking-[0.055em]">
                  NUMERABBLE
                  <span className="rounded bg-cyan/15 px-1 py-0.5 text-[8px] font-bold text-cyan">EDU</span>
                </span>
                <span className="mt-1 block text-[9px] uppercase tracking-[0.18em] text-white/40">
                  Matematyka strategiczna
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
              Portal pilotażowy dla szkół. Łączy grę matematyczną z mierzalną telemetrią i praktycznym
              wsparciem nauczyciela — bez obowiązkowych kont uczniów.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-sm">
              <a
                href="mailto:kontakt@numerabble.edu.pl"
                className="inline-flex items-center gap-2 text-white/70 transition hover:text-cyan"
              >
                <Mail className="h-4 w-4 text-cyan/70" />
                kontakt@numerabble.edu.pl
              </a>
              <a
                href="tel:+48512373711"
                className="inline-flex items-center gap-2 text-white/70 transition hover:text-cyan"
              >
                <Phone className="h-4 w-4 text-cyan/70" />
                Tel. 512 373 711
              </a>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge variant="dark">Pilotaż 2027 · nabór otwarty</Badge>
              <Badge variant="dark">
                <ShieldCheck className="h-3 w-3" />
                Dane demonstracyjne
              </Badge>
            </div>
          </div>

          <FooterColumn title="Produkt" links={productLinks} />
          <FooterColumn title="Program" links={programLinks} />

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">Informacje</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {legalLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-white/60 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/logowanie"
                  className="inline-flex items-center gap-1 text-sm font-medium text-cyan transition hover:text-cyan-300"
                >
                  Logowanie nauczyciela
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
            <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-3">
              <p className="text-[11px] font-semibold text-white/75">Wersja demonstracyjna</p>
              <p className="mt-1 text-[11px] leading-4 text-white/40">
                Prototyp produktu. Wyniki pilotażu w panelu są przykładowe i nie stanowią potwierdzenia
                skuteczności dydaktycznej.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2027 NUMERABBLE EDU. Prototyp przygotowany na potrzeby pilotażu szkolnego.</p>
          <p>
            Strona w języku polskim · Projekt i implementacja: prototyp NUMERABBLE EDU · dane fikcyjne
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">{title}</h3>
      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="group inline-flex items-center gap-1.5 text-sm text-white/60 transition hover:text-white">
              {link.label}
              <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-60" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}