import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn('h-8 w-8', className)}
    >
      <rect width="36" height="36" rx="9" fill="#0B1728" />
      <rect x="1" y="1" width="34" height="34" rx="8" stroke="white" strokeOpacity="0.12" />
      <path d="M11 25V11L25 25V11" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="27" r="2.6" fill="#F5B942" />
      <path d="M8 8H13" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 8V13" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function BrandLogo({
  tone = 'light',
  compact = false,
  showPilot = false,
  className,
}: {
  tone?: 'light' | 'dark'
  compact?: boolean
  showPilot?: boolean
  className?: string
}) {
  return (
    <Link
      to="/"
      className={cn('group inline-flex items-center gap-2.5 focus-visible:outline-none', className)}
      aria-label="NUMERABBLE EDU — strona główna"
    >
      <BrandMark className="transition-transform duration-200 group-hover:-translate-y-0.5" />
      <span className="flex flex-col">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              'font-display text-[15px] font-extrabold leading-none tracking-[0.055em] whitespace-nowrap',
              tone === 'light' ? 'text-white' : 'text-navy dark:text-white',
            )}
          >
            NUMERABBLE
          </span>
          <span
            className={cn(
              'rounded-[4px] px-1 py-0.5 text-[8px] font-bold leading-none tracking-[0.08em]',
              tone === 'light' ? 'bg-cyan/15 text-cyan' : 'bg-primary-50 text-primary-700 dark:bg-primary-900/60 dark:text-primary-200',
            )}
          >
            EDU
          </span>
        </span>
        {!compact ? (
          <span
            className={cn(
              'mt-1 text-[9px] font-medium uppercase leading-none tracking-[0.16em] whitespace-nowrap',
              tone === 'light' ? 'text-white/45' : 'text-muted-foreground',
            )}
          >
            Matematyka strategiczna
          </span>
        ) : null}
      </span>
      {showPilot ? (
        <span
          className={cn(
            'ml-1 hidden whitespace-nowrap rounded-full border px-2 py-1 text-[9px] font-semibold uppercase leading-none tracking-[0.08em] min-[1400px]:inline-flex',
            tone === 'light'
              ? 'border-white/15 bg-white/[0.04] text-white/60'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          Program pilotażowy 2027
        </span>
      ) : null}
    </Link>
  )
}