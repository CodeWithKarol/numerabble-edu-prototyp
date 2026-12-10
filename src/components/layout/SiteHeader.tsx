import { useEffect, useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { ThemeToggle } from './ThemeToggle'
import { cn } from '../../lib/utils'

const navigation = [
  { to: '/gra', label: 'Graj' },
  { to: '/jak-grac', label: 'Jak grać' },
  { to: '/dla-szkol', label: 'Dla szkół' },
  { to: '/materialy', label: 'Materiały' },
  { to: '/o-projekcie', label: 'O projekcie' },
]

export function SiteHeader({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const menuId = useId()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b backdrop-blur-xl transition-colors',
        dark
          ? 'border-white/[0.08] bg-navy/85 text-white'
          : 'border-border bg-background/90 text-foreground',
      )}
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-7">
          <BrandLogo tone={dark ? 'light' : 'dark'} showPilot />
          <nav aria-label="Nawigacja główna" className="hidden items-center gap-0.5 min-[1200px]:flex">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan',
                    isActive
                      ? dark
                        ? 'bg-white/[0.07] text-white'
                        : 'bg-muted text-foreground'
                      : dark
                        ? 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 min-[1200px]:flex">
          <NavLink
            to="/panel"
            className={({ isActive }) =>
              cn(
                'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan',
                dark
                  ? isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                  : isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            Panel nauczyciela
          </NavLink>
          <ThemeToggle light={dark} />
          <Link
            to="/dolacz"
            className={cn(
              'group ml-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-[13px] font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan',
              dark
                ? 'bg-cyan text-navy hover:bg-cyan-300'
                : 'bg-primary text-white hover:bg-primary-600',
            )}
          >
            Dołącz do sesji
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 min-[1200px]:hidden">
          <Link
            to="/dolacz"
            className={cn(
              'inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold',
              dark ? 'bg-cyan text-navy' : 'bg-primary text-white',
            )}
          >
            Dołącz
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Zamknij menu' : 'Otwórz menu'}
            className={cn(
              'inline-flex h-9 w-9 items-center justify-center rounded-lg border transition',
              dark ? 'border-white/15 text-white hover:bg-white/10' : 'border-border hover:bg-muted',
            )}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id={menuId}
          className={cn(
            'border-t px-5 pb-5 pt-3 min-[1200px]:hidden',
            dark ? 'border-white/10 bg-navy text-white' : 'border-border bg-background text-foreground',
          )}
        >
          <nav aria-label="Nawigacja mobilna" className="flex flex-col gap-1">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition',
                    isActive
                      ? dark
                        ? 'bg-white/10 text-white'
                        : 'bg-muted text-foreground'
                      : dark
                        ? 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4 opacity-40" />
              </NavLink>
            ))}
            <NavLink
              to="/panel"
              className={cn(
                'flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold',
                dark ? 'text-cyan hover:bg-white/[0.06]' : 'text-primary hover:bg-muted',
              )}
            >
              Panel nauczyciela
              <ArrowUpRight className="h-4 w-4 opacity-60" />
            </NavLink>
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-4">
            <span className={cn('text-[11px]', dark ? 'text-white/45' : 'text-muted-foreground')}>
              Prototyp · Program pilotażowy 2027
            </span>
            <ThemeToggle light={dark} />
          </div>
        </div>
      ) : null}
    </header>
  )
}