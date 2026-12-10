import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  Database,
  Download,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { BrandLogo } from '../layout/BrandLogo'
import { ThemeToggle } from '../layout/ThemeToggle'
import { Badge, Button } from '../ui'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { PanelFilterProvider, usePanelFilters } from '../../context/PanelFilterContext'
import { cn, initials } from '../../lib/utils'

const navigation = [
  { to: '/panel', label: 'Przegląd', icon: LayoutDashboard, end: true },
  { to: '/panel/klasy', label: 'Moje klasy', icon: Users },
  { to: '/panel/sesje', label: 'Sesje treningowe', icon: GraduationCap },
  { to: '/panel/telemetria', label: 'Telemetria', icon: Activity },
  { to: '/panel/raporty', label: 'Raporty', icon: BarChart3 },
  { to: '/panel/materialy', label: 'Materiały dydaktyczne', icon: BookOpen },
  { to: '/panel/ustawienia', label: 'Ustawienia', icon: Settings },
]

const breadcrumbLabels: Record<string, string> = {
  '/panel': 'Przegląd',
  '/panel/klasy': 'Moje klasy',
  '/panel/sesje': 'Sesje treningowe',
  '/panel/telemetria': 'Telemetria',
  '/panel/raporty': 'Raporty',
  '/panel/materialy': 'Materiały dydaktyczne',
  '/panel/ustawienia': 'Ustawienia',
}

export function PanelLayout() {
  const { role } = useAuth()
  if (role !== 'teacher') {
    return <PanelGate />
  }
  return (
    <PanelFilterProvider>
      <PanelShell />
    </PanelFilterProvider>
  )
}

function PanelGate() {
  const { loginAs, role } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy p-5 text-white">
      <div className="absolute inset-0 surface-grid opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/3 top-0 h-[420px] w-[420px] rounded-full bg-primary/15 blur-[100px]" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0D1C30] p-7 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <BrandLogo tone="light" />
        <div className="mt-7 flex h-11 w-11 items-center justify-center rounded-xl border border-cyan/25 bg-cyan/10 text-cyan">
          <GraduationCap className="h-5 w-5" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">Panel nauczyciela</h1>
        <p className="mt-2 text-xs leading-5 text-white/45">
          {role === 'guest' || role === 'student'
            ? 'Jesteś w trybie gościa lub ucznia. Panel analityczny wymaga roli nauczyciela.'
            : 'To obszar demonstracyjny. Otwórz panel jednym kliknięciem — bez rejestracji i bez danych osobowych.'}
        </p>
        <div className="mt-6 space-y-2">
          <Button
            size="lg"
            className="w-full bg-cyan text-navy hover:bg-cyan-300"
            onClick={() => {
              loginAs('teacher')
              navigate(`${location.pathname}${location.search}`)
            }}
          >
            Otwórz demo panelu nauczyciela
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline-light"
            size="lg"
            className="w-full"
            onClick={() => navigate('/logowanie?next=/panel')}
          >
            Przejdź do logowania
          </Button>
        </div>
        <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-white/70">
            <ShieldCheck className="h-3 w-3 text-teal-400" />
            Dane demonstracyjne
          </p>
          <p className="mt-1 text-[9px] leading-4 text-white/30">
            Panel zawiera fikcyjne placówki SP-01, SP-02, LO-01 i LO-02. Nie zawiera prawdziwych danych uczniów.
          </p>
        </div>
        <Link to="/" className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium text-white/40 transition hover:text-white">
          <ArrowLeft className="h-3 w-3" />
          Wróć do strony głównej
        </Link>
      </div>
    </div>
  )
}

function PanelShell() {
  const { teacher, logout } = useAuth()
  const { getSchool, classes, dataSource, setDataSource, liveEvents, sessions } = useData()
  const { filters, setFilter } = usePanelFilters()
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsRead, setNotificationsRead] = useState(false)
  const notificationRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const school = getSchool(teacher.schoolId)
  const currentLabel = breadcrumbLabels[location.pathname] ?? 'Panel'
  const activeClasses = classes
    .filter((item) => !item.archived)
    .filter((item) => filters.schoolId === 'all' || item.schoolId === filters.schoolId)
  const activeSession = sessions.find((session) => session.status === 'active')
  const showGlobalFilters = location.pathname === '/panel' || location.pathname === '/panel/telemetria'

  useEffect(() => {
    setSidebarOpen(false)
    setNotificationsOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    if (!sidebarOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [sidebarOpen])

  const notifications = [
    {
      id: 'final',
      title: 'Sesja finałowa zakończona',
      description: 'Klasa 6A · poprawność kolejności działań 89%',
      time: '2 godz. temu',
      icon: Check,
      to: '/panel/raporty',
    },
    {
      id: 'report',
      title: 'Raport zbiorczy gotowy',
      description: 'Pilotaż referencyjny · 4 placówki, 40 sesji',
      time: 'wczoraj',
      icon: Download,
      to: '/panel/raporty',
    },
    {
      id: 'live',
      title: dataSource === 'live' ? 'Bieżąca rozgrywka aktywna' : 'Dane demonstracyjne włączone',
      description:
        dataSource === 'live'
          ? `${liveEvents.length} zdarzeń w lokalnej telemetrii demonstratora`
          : 'Przełącz źródło na bieżącą rozgrywkę, aby zobaczyć własne ruchy',
      time: 'teraz',
      icon: Activity,
      to: '/panel/telemetria',
    },
  ]

  const handleSource = (source: 'demo' | 'live') => {
    setDataSource(source)
    toast({
      title: source === 'demo' ? 'Włączono dane pilotażu' : 'Włączono dane bieżącej rozgrywki',
      description:
        source === 'demo'
          ? 'Dashboard pokazuje przykładowe dane referencyjne. Wyraźnie oznaczone jako demo.'
          : liveEvents.length
            ? `Dashboard przeliczy się na podstawie ${liveEvents.length} zdarzeń z demonstratora.`
            : 'Brak zdarzeń. Wykonaj ruch na planszy lub rozpocznij sesję, aby dane się pojawiły.',
      variant: 'info',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="panel-main-shell min-w-0 flex-1 lg:pl-[248px]">
          <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xl no-print">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted lg:hidden"
                  aria-label="Otwórz menu panelu"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <nav aria-label="Ścieżka nawigacji" className="hidden items-center gap-1.5 text-[10px] text-muted-foreground sm:flex">
                  <Link to="/panel" className="hover:text-foreground">Panel</Link>
                  <span aria-hidden="true">/</span>
                  <span className="font-medium text-foreground">{currentLabel}</span>
                </nav>
                <span className="text-xs font-semibold sm:hidden">{currentLabel}</span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                {showGlobalFilters ? (
                <div className="hidden items-center gap-1.5 xl:flex">
                  <label className="sr-only" htmlFor="top-class">Wybór klasy</label>
                  <div className="relative">
                    <select
                      id="top-class"
                      value={filters.classId}
                      onChange={(event) => setFilter('classId', event.target.value)}
                      className="h-8 appearance-none rounded-md border border-border bg-card pl-2.5 pr-7 text-[10px] font-medium text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <option value="all">Wszystkie klasy</option>
                      {activeClasses.map((classroom) => (
                        <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  <label className="sr-only" htmlFor="top-period">Wybór zakresu dat</label>
                  <div className="relative">
                    <select
                      id="top-period"
                      value={filters.period}
                      onChange={(event) => setFilter('period', event.target.value as 'all' | '7d' | '14d')}
                      className="h-8 appearance-none rounded-md border border-border bg-card pl-2.5 pr-7 text-[10px] font-medium text-foreground outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      <option value="all">Cały pilotaż</option>
                      <option value="14d">Ostatnie 14 dni</option>
                      <option value="7d">Ostatnie 7 dni</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
                ) : null}

                <div className="hidden items-center gap-1 rounded-lg border border-border bg-card p-0.5 md:flex" role="group" aria-label="Źródło danych">
                  <button
                    type="button"
                    onClick={() => handleSource('demo')}
                    aria-pressed={dataSource === 'demo'}
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-md px-2 text-[9px] font-semibold transition',
                      dataSource === 'demo' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Database className="h-2.5 w-2.5" />
                    Pilotaż
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSource('live')}
                    aria-pressed={dataSource === 'live'}
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-md px-2 text-[9px] font-semibold transition',
                      dataSource === 'live' ? 'bg-teal-600 text-white' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Activity className="h-2.5 w-2.5" />
                    Bieżąca
                  </button>
                </div>

                <ThemeToggle />

                <div className="relative" ref={notificationRef}>
                  <button
                    type="button"
                    onClick={() => { setNotificationsOpen((value) => !value); setNotificationsRead(true) }}
                    aria-expanded={notificationsOpen}
                    aria-label="Powiadomienia"
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    <Bell className="h-4 w-4" />
                    {!notificationsRead ? (
                      <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-gold ring-2 ring-card" />
                    ) : null}
                  </button>
                  {notificationsOpen ? (
                    <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-border bg-card shadow-elevated animate-scale-in">
                      <div className="flex items-center justify-between border-b border-border px-4 py-3">
                        <p className="text-[11px] font-semibold">Powiadomienia</p>
                        <span className="text-[9px] text-muted-foreground">demo</span>
                      </div>
                      <div className="divide-y divide-border">
                        {notifications.map((notification) => {
                          const Icon = notification.icon
                          return (
                            <button
                              key={notification.id}
                              type="button"
                              onClick={() => { navigate(notification.to); setNotificationsOpen(false) }}
                              className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-muted/40"
                            >
                              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary dark:bg-primary-900/40 dark:text-primary-200">
                                <Icon className="h-3 w-3" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[10px] font-semibold">{notification.title}</span>
                                <span className="mt-0.5 block text-[9px] leading-4 text-muted-foreground">{notification.description}</span>
                                <span className="mt-1 block text-[8px] text-muted-foreground/60">{notification.time}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      <div className="border-t border-border px-4 py-2">
                        <p className="text-[8px] text-muted-foreground">Powiadomienia demonstracyjne · brak wysyłki e-mail</p>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((value) => !value)}
                    aria-expanded={profileOpen}
                    className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card pl-1.5 pr-2 transition hover:bg-muted"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[9px] font-bold text-white">
                      {initials(teacher.name)}
                    </span>
                    <span className="hidden text-left lg:block">
                      <span className="block max-w-[110px] truncate text-[9px] font-semibold leading-3">{teacher.name}</span>
                      <span className="block text-[8px] leading-3 text-muted-foreground">nauczyciel demo</span>
                    </span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                  {profileOpen ? (
                    <div className="absolute right-0 top-11 z-50 w-56 overflow-hidden rounded-xl border border-border bg-card shadow-elevated animate-scale-in">
                      <div className="border-b border-border p-3">
                        <p className="text-[10px] font-semibold">{teacher.name}</p>
                        <p className="mt-0.5 truncate text-[9px] text-muted-foreground">{teacher.email}</p>
                        <Badge variant="neutral" className="mt-2 text-[8px]">profil demonstracyjny</Badge>
                      </div>
                      <div className="p-1">
                        <Link to="/panel/ustawienia" className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] hover:bg-muted">
                          <Settings className="h-3 w-3" /> Ustawienia profilu
                        </Link>
                        <Link to="/gra" className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] hover:bg-muted">
                          <ArrowLeft className="h-3 w-3 rotate-90" /> Powrót do gry
                        </Link>
                        <button
                          type="button"
                          onClick={() => { logout(); navigate('/logowanie') }}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[10px] text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <LogOut className="h-3 w-3" /> Wyloguj
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>

                <Button
                  size="sm"
                  className="hidden sm:inline-flex"
                  onClick={() => navigate('/panel/sesje?create=1')}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Rozpocznij sesję
                </Button>
                <button
                  type="button"
                  onClick={() => navigate('/panel/sesje?create=1')}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white sm:hidden"
                  aria-label="Rozpocznij sesję"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto border-t border-border/60 px-4 py-2 scrollbar-thin md:hidden">
              <span className="text-[9px] font-medium text-muted-foreground">Dane:</span>
              <button
                type="button"
                onClick={() => handleSource('demo')}
                className={cn(
                  'shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold',
                  dataSource === 'demo' ? 'border-primary bg-primary text-white' : 'border-border text-muted-foreground',
                )}
              >
                Pilotaż demo
              </button>
              <button
                type="button"
                onClick={() => handleSource('live')}
                className={cn(
                  'shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold',
                  dataSource === 'live' ? 'border-teal-600 bg-teal-600 text-white' : 'border-border text-muted-foreground',
                )}
              >
                Bieżąca rozgrywka
              </button>
              {activeSession ? (
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[8px] text-teal-600">
                  <span className="h-1 w-1 animate-pulse rounded-full bg-teal-500" />
                  sesja aktywna
                </span>
              ) : null}
            </div>
          </header>

          <main className="panel-content p-4 sm:p-6 lg:p-7">
            <Outlet />
          </main>

          <footer className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-[9px] text-muted-foreground sm:px-6">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3 text-teal-600" />
              Prototyp NUMERABBLE EDU · dane demonstracyjne
            </span>
            <span>
              {school?.name ?? 'Placówka demo'} · {teacher.demo ? 'profil nauczyciela demo' : ''}
            </span>
          </footer>
        </div>
      </div>
      <MobileSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  )
}

function Sidebar() {
  const { teacher, logout } = useAuth()
  const { getSchool, sessions } = useData()
  const navigate = useNavigate()
  const school = getSchool(teacher.schoolId)
  const pendingSessions = sessions.filter((session) => session.status !== 'completed').length
  return (
    <aside className="no-print fixed inset-y-0 left-0 z-50 hidden w-[248px] border-r border-border bg-card lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-border px-4">
        <BrandLogo tone="dark" compact />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy text-[8px] font-bold text-white">EDU</span>
          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold">Panel pilotażu 2027</p>
            <p className="text-[8px] text-muted-foreground">Dane demonstracyjne</p>
          </div>
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-500" />
        </div>
        <p className="px-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/60">Przestrzeń szkoły</p>
        <nav aria-label="Nawigacja panelu" className="mt-2 flex flex-col gap-0.5">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11px] font-medium transition',
                    isActive
                      ? 'bg-primary-50 text-primary-800 dark:bg-primary-900/30 dark:text-primary-200'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive ? <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary" /> : null}
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.to === '/panel/sesje' && pendingSessions > 0 ? (
                      <span className="rounded bg-muted px-1 text-[8px] text-muted-foreground">{pendingSessions}</span>
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-5 rounded-lg border border-border bg-muted/30 p-3">
          <p className="flex items-center gap-1.5 text-[9px] font-semibold">
            <Sparkles className="h-3 w-3 text-gold-600" />
            Status pilotażu
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
            <div className="h-full w-full rounded-full bg-teal" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[8px] text-muted-foreground">
            <span>4 / 4 placówki</span>
            <span>100%</span>
          </div>
          <Link to="/panel/raporty" className="mt-2 inline-flex items-center gap-1 text-[8px] font-semibold text-primary">
            Zobacz raport
            <ArrowRight className="h-2.5 w-2.5" />
          </Link>
        </div>
      </div>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2 rounded-lg px-1 py-1">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy text-[9px] font-bold text-white">
            {initials(teacher.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold">{teacher.name}</p>
            <p className="truncate text-[8px] text-muted-foreground">{school?.shortName ?? 'Placówka demo'}</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1">
          <Link
            to="/gra"
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-border text-[8px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-2.5 w-2.5 rotate-90" />
            Do gry
          </Link>
          <button
            type="button"
            onClick={() => { logout(); navigate('/logowanie') }}
            className="inline-flex h-7 items-center justify-center gap-1 rounded-md border border-border text-[8px] font-medium text-muted-foreground transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-2.5 w-2.5" />
            Wyloguj
          </button>
        </div>
      </div>
    </aside>
  )
}

function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { teacher, logout } = useAuth()
  const { getSchool } = useData()
  const navigate = useNavigate()
  const school = getSchool(teacher.schoolId)
  const id = useId()
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <button type="button" className="absolute inset-0 bg-navy/60 backdrop-blur-sm" aria-label="Zamknij menu" onClick={onClose} />
      <aside id={id} role="dialog" aria-modal="true" aria-label="Nawigacja panelu nauczyciela" className="relative flex h-full w-[280px] flex-col border-r border-border bg-card shadow-elevated animate-fade-in">
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <BrandLogo tone="dark" compact />
          <button type="button" onClick={onClose} aria-label="Zamknij menu" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav aria-label="Nawigacja panelu" className="flex-1 overflow-y-auto p-3">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'mb-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[11px] font-medium transition',
                    isActive
                      ? 'bg-primary-50 text-primary-800 dark:bg-primary-900/30 dark:text-primary-200'
                      : 'text-muted-foreground hover:bg-muted',
                  )
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>
        <div className="border-t border-border p-3">
          <p className="text-[10px] font-semibold">{teacher.name}</p>
          <p className="text-[8px] text-muted-foreground">{school?.shortName}</p>
          <div className="mt-2 flex gap-1.5">
            <Link to="/gra" onClick={onClose} className="flex-1 rounded-md border border-border py-1.5 text-center text-[8px]">Do gry</Link>
            <button
              type="button"
              onClick={() => { logout(); navigate('/logowanie') }}
              className="flex-1 rounded-md border border-border py-1.5 text-[8px] text-red-600"
            >
              Wyloguj
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}