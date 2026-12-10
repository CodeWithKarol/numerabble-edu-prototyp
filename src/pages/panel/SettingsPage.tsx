import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  Bell,
  CheckCircle2,
  Database,
  Info,
  LogOut,
  Moon,
  RefreshCcw,
  Save,
  Settings,
  ShieldCheck,
  Sun,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  Input,
  Select,
  Switch,
  buttonVariants,
} from '../../components/ui'
import { formatNumber, initials } from '../../lib/utils'

const SETTINGS_KEY = 'numerabble.edu.settings.v1'

interface LocalSettings {
  reduceMotion: boolean
  notifications: {
    sessionComplete: boolean
    weeklySummary: boolean
    liveEvents: boolean
  }
}

const defaultSettings: LocalSettings = {
  reduceMotion: false,
  notifications: { sessionComplete: true, weeklySummary: false, liveEvents: true },
}

export function SettingsPage() {
  const { teacher, updateTeacher, logout } = useAuth()
  const { schools, classes, sessions, liveEvents, dataSource, setDataSource, resetDemoData, clearLiveData } = useData()
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()
  const [name, setName] = useState(teacher.name)
  const [email, setEmail] = useState(teacher.email)
  const [schoolId, setSchoolId] = useState(teacher.schoolId)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<LocalSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY)
      return raw ? { ...defaultSettings, ...(JSON.parse(raw) as Partial<LocalSettings>) } : defaultSettings
    } catch {
      return defaultSettings
    }
  })
  const [resetOpen, setResetOpen] = useState(false)
  const [clearLiveOpen, setClearLiveOpen] = useState(false)
  const [clearCommentsOpen, setClearCommentsOpen] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion)
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])

  const saveProfile = async () => {
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      toast({ title: 'Sprawdź dane profilu', description: 'Imię i nazwisko oraz poprawny e-mail są wymagane.', variant: 'error' })
      return
    }
    setSaving(true)
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    updateTeacher({ name: name.trim(), email: email.trim(), schoolId })
    setSaving(false)
    toast({ title: 'Profil zapisany', description: 'Zmiany są widoczne w panelu. To profil demonstracyjny.', variant: 'success' })
  }

  const toggleNotification = (key: keyof LocalSettings['notifications']) => {
    setSettings((current) => ({
      ...current,
      notifications: { ...current.notifications, [key]: !current.notifications[key] },
    }))
  }

  const clearComments = () => {
    const keys = Object.keys(localStorage).filter((key) => key.startsWith('numerabble.edu.report-comment.'))
    keys.forEach((key) => localStorage.removeItem(key))
    setClearCommentsOpen(false)
    toast({ title: 'Komentarze raportów wyczyszczone', description: `${keys.length} zapisanych komentarzy usunięto lokalnie.`, variant: 'success' })
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Ustawienia</p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Profil, preferencje i dane</h1>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Wszystkie ustawienia w prototypie są lokalne. Nie wymagają konta w zewnętrznej usłudze.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold">Profil nauczyciela</h2>
              <Badge variant="neutral" className="ml-auto text-[8px]">demo</Badge>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-sm font-bold text-white">{initials(teacher.name)}</span>
              <div>
                <p className="text-[12px] font-semibold">{teacher.name}</p>
                <p className="text-[10px] text-muted-foreground">{teacher.email}</p>
                <p className="mt-0.5 text-[8px] text-muted-foreground">profil demonstracyjny · bez weryfikacji serwera</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Imię i nazwisko" htmlFor="profile-name">
                <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />
              </Field>
              <Field label="Służbowy e-mail" htmlFor="profile-email">
                <Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </Field>
              <Field label="Placówka" htmlFor="profile-school" className="sm:col-span-2">
                <Select id="profile-school" value={schoolId} onChange={(event) => setSchoolId(event.target.value)}>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>{school.id} · {school.name}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
              <p className="text-[9px] text-muted-foreground">Dane profilu są fikcyjne i służą tylko do prezentacji.</p>
              <Button size="sm" onClick={() => void saveProfile()} disabled={saving}>
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Zapisywanie…' : 'Zapisz profil'}
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold">Wygląd i dostępność</h2>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-[10px] font-semibold">Motyw interfejsu</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-sm">
                  {[
                    { value: 'light' as const, label: 'Jasny', icon: Sun },
                    { value: 'dark' as const, label: 'Ciemny', icon: Moon },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setTheme(item.value)}
                        aria-pressed={theme === item.value}
                        className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-[10px] font-semibold transition ${theme === item.value ? 'border-primary bg-primary-50 text-primary dark:bg-primary-900/30' : 'border-border bg-background text-muted-foreground hover:bg-muted'}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {item.label}
                        {theme === item.value ? <CheckCircle2 className="h-3 w-3" /> : null}
                      </button>
                    )
                  })}
                </div>
              </div>
              <Switch
                checked={settings.reduceMotion}
                onCheckedChange={(checked) => setSettings((current) => ({ ...current, reduceMotion: checked }))}
                label="Ogranicz animacje"
                description="Wyłącza animacje interfejsu. Domyślnie respektujemy też ustawienie systemowe prefers-reduced-motion."
              />
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="flex items-center gap-1.5 text-[9px] font-semibold"><Accessibility className="h-3 w-3 text-primary" /> Dostępność</p>
                <p className="mt-1 text-[9px] leading-4 text-muted-foreground">
                  Portal ma widoczne stany fokus, etykiety formularzy, obsługę klawiatury i możliwość
                  wyłączenia limitu czasu. Nie deklarujemy pełnej zgodności z WCAG 2.1 AA bez audytu.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold">Powiadomienia</h2>
            </div>
            <div className="mt-4 space-y-3.5">
              <Switch
                checked={settings.notifications.sessionComplete}
                onCheckedChange={() => toggleNotification('sessionComplete')}
                label="Sesja zakończona"
                description="Informacja po zakończeniu sesji i zapisaniu wyników."
              />
              <Switch
                checked={settings.notifications.weeklySummary}
                onCheckedChange={() => toggleNotification('weeklySummary')}
                label="Tygodniowe podsumowanie"
                description="W prototypie nie jest wysyłane e-mailowo. Ustawienie zapisuje preferencję lokalnie."
              />
              <Switch
                checked={settings.notifications.liveEvents}
                onCheckedChange={() => toggleNotification('liveEvents')}
                label="Nowe zdarzenia telemetrii"
                description="Wskaźnik w panelu pojawia się, gdy demonstrator zapisze nowe zdarzenia."
              />
            </div>
            <p className="mt-3 flex items-start gap-1.5 rounded border border-border bg-muted/30 p-2.5 text-[8px] leading-3.5 text-muted-foreground">
              <Info className="mt-0.5 h-2.5 w-2.5 shrink-0" />
              Prototyp nie wysyła e-maili ani powiadomień push. Brak backendu i zewnętrznych usług.
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <h2 className="text-[12px] font-semibold">Dane demonstratora</h2>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'Klasy', value: classes.length },
                { label: 'Sesje', value: sessions.length },
                { label: 'Zdarzenia demo', value: 'wygenerowane' },
                { label: 'Zdarzenia lokalne', value: liveEvents.length },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border bg-muted/20 p-2.5">
                  <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">{item.label}</p>
                  <p className="mt-1 font-mono text-[11px] font-semibold">{typeof item.value === 'number' ? formatNumber(item.value) : item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                <div>
                  <p className="text-[10px] font-semibold">Źródło danych w panelu</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">Domyślne źródło po otwarciu dashboardu.</p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDataSource('demo')}
                    className={`rounded-md border px-2.5 py-1 text-[9px] font-semibold ${dataSource === 'demo' ? 'border-primary bg-primary text-white' : 'border-border text-muted-foreground'}`}
                  >
                    Dane pilotażu
                  </button>
                  <button
                    type="button"
                    onClick={() => setDataSource('live')}
                    className={`rounded-md border px-2.5 py-1 text-[9px] font-semibold ${dataSource === 'live' ? 'border-teal-600 bg-teal-600 text-white' : 'border-border text-muted-foreground'}`}
                  >
                    Bieżąca
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                <div>
                  <p className="text-[10px] font-semibold">Zdarzenia bieżącej rozgrywki</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">Usuwa wyłącznie lokalną telemetrię demonstratora.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setClearLiveOpen(true)} disabled={!liveEvents.length}>
                  <Trash2 className="h-3 w-3" /> Wyczyść
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                <div>
                  <p className="text-[10px] font-semibold">Komentarze raportów</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">Usuwa komentarze zapisane lokalnie.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setClearCommentsOpen(true)}>
                  <Trash2 className="h-3 w-3" /> Wyczyść
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50/40 p-3 dark:border-red-900 dark:bg-red-950/20">
                <div>
                  <p className="text-[10px] font-semibold text-red-700 dark:text-red-300">Przywróć dane demonstracyjne</p>
                  <p className="mt-0.5 text-[9px] text-muted-foreground">Usuwa zmiany klas, sesji i telemetrię, przywraca stan początkowy.</p>
                </div>
                <Button variant="danger" size="sm" onClick={() => setResetOpen(true)}>
                  <RefreshCcw className="h-3 w-3" /> Resetuj demo
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold">Sesja demonstracyjna</p>
                <p className="mt-0.5 text-[9px] text-muted-foreground">Wylogowanie zakończy lokalny tryb nauczyciela.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => { logout(); window.location.href = '/logowanie' }}>
                <LogOut className="h-3 w-3" /> Wyloguj się
              </Button>
            </div>
          </Card>
        </div>

        <aside className="space-y-3">
          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              Prywatność w prototypie
            </p>
            <p className="mt-1.5 text-[9px] leading-4 text-muted-foreground">
              Klasy, sesje i zdarzenia są zapisane w localStorage tej przeglądarki. Nie trafiają do żadnego
              backendu. Możesz je wyczyścić w każdej chwili.
            </p>
            <Link to="/prywatnosc" className="mt-2 inline-flex items-center gap-1 text-[9px] font-semibold text-primary hover:underline">
              Informacja o ochronie danych
            </Link>
          </Card>
          <Card className="p-4">
            <p className="text-[10px] font-semibold">Status produktu</p>
            <div className="mt-2 space-y-1.5 text-[9px] text-muted-foreground">
              <p className="flex justify-between gap-2"><span>Wersja</span><span className="font-mono">prototyp 1.0</span></p>
              <p className="flex justify-between gap-2"><span>Pilotaż</span><span>2027</span></p>
              <p className="flex justify-between gap-2"><span>Backend</span><span>brak</span></p>
              <p className="flex justify-between gap-2"><span>xAPI / LRS</span><span>nieaktywne</span></p>
              <p className="flex justify-between gap-2"><span>Dane uczniów</span><span>brak</span></p>
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-[10px] font-semibold">Potrzebujesz pomocy?</p>
            <p className="mt-1 text-[9px] leading-4 text-muted-foreground">Napisz do zespołu pilotażu.</p>
            <a href="mailto:kontakt@numerabble.edu.pl" className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-2 w-full' })}>kontakt@numerabble.edu.pl</a>
          </Card>
          <Link to="/panel" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'w-full' })}>
            Wróć do przeglądu
          </Link>
        </aside>
      </div>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Przywrócić stan początkowy demonstratora?"
        description="Usunięte zostaną klasy, sesje i telemetria dodane w tej przeglądarce. Dane demonstracyjne zostaną wygenerowane ponownie."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>Anuluj</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemoData()
                setResetOpen(false)
                toast({ title: 'Dane demo przywrócone', description: 'Klasy, sesje i telemetria wróciły do stanu początkowego.', variant: 'success' })
              }}
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Resetuj wszystko
            </Button>
          </>
        }
      >
        <div className="rounded-lg border border-red-200 bg-red-50/50 p-3 text-[10px] leading-4 text-muted-foreground dark:border-red-900 dark:bg-red-950/20">
          Tej operacji nie można cofnąć. Ustawienia motywu i profil nauczyciela pozostaną bez zmian.
        </div>
      </Dialog>

      <Dialog
        open={clearLiveOpen}
        onClose={() => setClearLiveOpen(false)}
        title="Wyczyścić zdarzenia bieżącej rozgrywki?"
        description="Usunięta zostanie lokalna telemetria demonstratora. Sesje i dane pilotażu pozostaną."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearLiveOpen(false)}>Anuluj</Button>
            <Button
              variant="danger"
              onClick={() => {
                clearLiveData()
                setClearLiveOpen(false)
                toast({ title: 'Telemetria wyczyszczona', description: 'Bieżąca rozgrywka nie ma już zapisanych zdarzeń.', variant: 'success' })
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Wyczyść
            </Button>
          </>
        }
      >
        <p className="text-[10px] leading-4 text-muted-foreground">
          Statystyki źródła „bieżąca rozgrywka” będą puste do następnego ruchu na planszy.
        </p>
      </Dialog>

      <Dialog
        open={clearCommentsOpen}
        onClose={() => setClearCommentsOpen(false)}
        title="Usunąć komentarze raportów?"
        description="Usunięte zostaną wyłącznie lokalne komentarze nauczyciela zapisane w raportach."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearCommentsOpen(false)}>Anuluj</Button>
            <Button variant="danger" onClick={clearComments}>
              <Trash2 className="h-3.5 w-3.5" /> Usuń komentarze
            </Button>
          </>
        }
      >
        <p className="text-[10px] leading-4 text-muted-foreground">
          Tej operacji nie można cofnąć. Nie wpływa na dane sesji ani telemetrię.
        </p>
      </Dialog>
    </div>
  )
}