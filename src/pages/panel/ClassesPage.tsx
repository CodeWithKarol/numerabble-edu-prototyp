import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { QRCodeSVG } from 'qrcode.react'
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Copy,
  GraduationCap,
  History,
  Pencil,
  Plus,
  QrCode,
  RefreshCcw,
  Search,
  Users,
  UsersRound,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  Input,
  Select,
  Textarea,
} from '../../components/ui'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import type { Classroom, EducationLevel } from '../../types'
import { copyToClipboard, formatDate, formatNumber, formatPercent, pluralPl } from '../../lib/utils'

const schema = z.object({
  schoolId: z.string().min(1, 'Wybierz szkołę.'),
  name: z.string().trim().min(1, 'Podaj nazwę klasy.').max(24, 'Nazwa może mieć maks. 24 znaki.'),
  level: z.enum(['4', '5', '6', '7', '8', 'LO-1', 'LO-2', 'LO-3', 'LO-4'], { message: 'Wybierz poziom.' }),
  size: z.number({ message: 'Podaj liczbę uczniów.' }).min(1, 'Minimum 1 uczeń.').max(40, 'Maksymalnie 40 uczniów.'),
  note: z.string().max(300, 'Maksymalnie 300 znaków.').optional(),
})

type FormValues = z.infer<typeof schema>

const levelLabels: Record<EducationLevel, string> = {
  '4': 'Klasa 4',
  '5': 'Klasa 5',
  '6': 'Klasa 6',
  '7': 'Klasa 7',
  '8': 'Klasa 8',
  'LO-1': 'Liceum 1',
  'LO-2': 'Liceum 2',
  'LO-3': 'Liceum 3',
  'LO-4': 'Liceum 4',
}

export function ClassesPage() {
  const { classes, schools, sessions, addClass, updateClass, archiveClass, regenerateClassCode, getSchool } = useData()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [showArchived, setShowArchived] = useState(false)
  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | null>(null)
  const [editing, setEditing] = useState<Classroom | null>(null)
  const [qrClass, setQrClass] = useState<Classroom | null>(null)
  const [historyClass, setHistoryClass] = useState<Classroom | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Classroom | null>(null)
  const [params, setParams] = useSearchParams()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: { schoolId: schools[0]?.id ?? '', name: '', level: '6', size: 24, note: '' },
  })

  const filtered = useMemo(
    () =>
      classes
        .filter((classroom) => (showArchived ? true : !classroom.archived))
        .filter((classroom) => schoolFilter === 'all' || classroom.schoolId === schoolFilter)
        .filter((classroom) => classroom.name.toLowerCase().includes(query.trim().toLowerCase()) || classroom.code.toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => a.schoolId.localeCompare(b.schoolId) || a.name.localeCompare(b.name)),
    [classes, query, schoolFilter, showArchived],
  )

  const classStats = useMemo(() => {
    const map = new Map<string, { sessions: number; attempts: number; correct: number; orderAttempts: number; orderCorrect: number }>()
    for (const classroom of classes) {
      const classSessions = sessions.filter((session) => session.classId === classroom.id)
      map.set(classroom.id, {
        sessions: classSessions.filter((session) => session.status === 'completed').length,
        attempts: classSessions.reduce((sum, session) => sum + session.attempts, 0),
        correct: classSessions.reduce((sum, session) => sum + session.correct, 0),
        orderAttempts: classSessions.reduce((sum, session) => sum + session.orderAttempts, 0),
        orderCorrect: classSessions.reduce((sum, session) => sum + session.orderCorrect, 0),
      })
    }
    return map
  }, [classes, sessions])

  const totalStudents = classes.filter((item) => !item.archived).reduce((sum, item) => sum + item.size, 0)
  const totalSessions = sessions.filter((session) => session.status === 'completed' && !classes.find((c) => c.id === session.classId)?.archived).length

  const openAdd = () => {
    setEditing(null)
    form.reset({ schoolId: schools[0]?.id ?? '', name: '', level: '6', size: 24, note: '' })
    setDialogMode('add')
  }

  const openEdit = (classroom: Classroom) => {
    setEditing(classroom)
    form.reset({
      schoolId: classroom.schoolId,
      name: classroom.name,
      level: classroom.level,
      size: classroom.size,
      note: classroom.note ?? '',
    })
    setDialogMode('edit')
  }

  useEffect(() => {
    if (params.get('create') !== '1') return
    openAdd()
    const next = new URLSearchParams(params)
    next.delete('create')
    setParams(next, { replace: true })
    // openAdd is intentionally read only for the query-triggered dialog.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, setParams])

  const onSubmit = (values: FormValues) => {
    if (dialogMode === 'edit' && editing) {
      updateClass(editing.id, {
        schoolId: values.schoolId,
        name: values.name,
        level: values.level,
        size: values.size,
        note: values.note?.trim() || undefined,
      })
      toast({ title: 'Klasa zaktualizowana', description: `${values.name} · ${levelLabels[values.level]}`, variant: 'success' })
    } else {
      const created = addClass(values)
      toast({
        title: 'Klasa utworzona',
        description: `Kod dostępu: ${created.code}. Możesz go skopiować lub pokazać jako QR.`,
        variant: 'success',
      })
    }
    setDialogMode(null)
    setEditing(null)
  }

  const copyCode = async (classroom: Classroom) => {
    const success = await copyToClipboard(classroom.code)
    toast({
      title: success ? 'Kod skopiowany' : 'Nie udało się skopiować',
      description: success ? `${classroom.name} · ${classroom.code}` : 'Zaznacz kod ręcznie.',
      variant: success ? 'success' : 'error',
    })
  }

  const joinUrl = (classroom: Classroom) => `${window.location.origin}/dolacz?code=${encodeURIComponent(classroom.code)}`

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Moje klasy</p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-[28px]">Klasy i kody dostępu</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Zarządzaj grupami pilotażowymi. Uczniowie dołączają kodem — bez kont i danych osobowych.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" />
          Dodaj klasę
        </Button>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: UsersRound, label: 'Aktywne klasy', value: classes.filter((item) => !item.archived).length, detail: `${classes.filter((item) => item.archived).length} w archiwum` },
          { icon: Users, label: 'Uczniowie (orientacyjnie)', value: formatNumber(totalStudents), detail: 'bez kont indywidualnych' },
          { icon: BookOpenCheck, label: 'Zakończone sesje', value: formatNumber(totalSessions), detail: 'we wszystkich klasach' },
          { icon: GraduationCap, label: 'Placówki', value: schools.length, detail: 'SP-01, SP-02, LO-01, LO-02' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{item.label}</p>
                <Icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="mt-1.5 font-display text-2xl font-semibold leading-none">{item.value}</p>
              <p className="mt-1 text-[9px] text-muted-foreground">{item.detail}</p>
            </Card>
          )
        })}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Szukaj klasy lub kodu…" className="pl-9" aria-label="Szukaj klas" />
        </div>
        <Select value={schoolFilter} onChange={(event) => setSchoolFilter(event.target.value)} className="sm:w-56" aria-label="Filtr szkoły">
          <option value="all">Wszystkie szkoły</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>{school.id} · {school.shortName}</option>
          ))}
        </Select>
        <button
          type="button"
          onClick={() => setShowArchived((value) => !value)}
          aria-pressed={showArchived}
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-[10px] font-semibold transition ${showArchived ? 'border-primary bg-primary-50 text-primary dark:bg-primary-900/30' : 'border-border bg-card text-muted-foreground hover:bg-muted'}`}
        >
          <Archive className="h-3.5 w-3.5" />
          Archiwum
        </button>
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((classroom) => {
            const stats = classStats.get(classroom.id)
            const orderRate = stats?.orderAttempts ? (stats.orderCorrect / stats.orderAttempts) * 100 : null
            const school = getSchool(classroom.schoolId)
            const classSessions = sessions.filter((session) => session.classId === classroom.id)
            const latest = classSessions
              .filter((session) => session.status === 'completed')
              .slice()
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
            const nextPlanned = classSessions
              .filter((session) => session.status !== 'completed')
              .slice()
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
            return (
              <Card key={classroom.id} className={`overflow-hidden ${classroom.archived ? 'opacity-65' : ''}`}>
                <div className="flex items-start justify-between gap-3 border-b border-border p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy font-display text-sm font-bold text-white">
                      {classroom.name}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="font-display text-base font-semibold">{classroom.name}</h2>
                        <Badge variant="neutral" className="text-[8px]">{levelLabels[classroom.level]}</Badge>
                        {classroom.archived ? <Badge variant="warning" className="text-[8px]">archiwum</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">
                        {school?.id} · {school?.shortName} · {classroom.size} uczniów
                      </p>
                      <p className="mt-0.5 text-[8px] text-muted-foreground/70">utworzona {formatDate(classroom.createdAt)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(classroom)}
                    className="rounded-md border border-border p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    aria-label={`Edytuj klasę ${classroom.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
                  <div className="p-3">
                    <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Sesje</p>
                    <p className="mt-1 font-mono text-sm font-semibold">{stats?.sessions ?? 0}</p>
                  </div>
                  <div className="p-3">
                    <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Równania</p>
                    <p className="mt-1 font-mono text-sm font-semibold">{formatNumber(stats?.correct ?? 0)}</p>
                  </div>
                  <div className="p-3">
                    <p className="text-[8px] uppercase tracking-[0.06em] text-muted-foreground">Kolejność</p>
                    <p className="mt-1 font-mono text-sm font-semibold">{formatPercent(orderRate)}</p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5">
                    <div>
                      <p className="text-[8px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Kod dostępu</p>
                      <p className="mt-0.5 font-mono text-[13px] font-semibold tracking-[0.08em]">{classroom.code}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => void copyCode(classroom)} aria-label="Kopiuj kod klasy" className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[9px] font-medium hover:bg-muted">
                        <Copy className="h-3 w-3" /> Kopiuj
                      </button>
                      <button type="button" onClick={() => setQrClass(classroom)} aria-label="Pokaż kod QR" className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[9px] font-medium hover:bg-muted">
                        <QrCode className="h-3 w-3" /> QR
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setHistoryClass(classroom)}
                      className="inline-flex items-center gap-1 text-[9px] font-semibold text-primary hover:underline"
                    >
                      <History className="h-3 w-3" />
                      Historia sesji ({classSessions.length})
                    </button>
                    <div className="flex items-center gap-2">
                      {latest ? (
                        <span className="text-[8px] text-muted-foreground">ostatnia: {formatDate(latest.date)}</span>
                      ) : nextPlanned ? (
                        <span className="text-[8px] text-muted-foreground">najbliższa: {formatDate(nextPlanned.date)}</span>
                      ) : null}
                      <Link
                        to={`/panel/sesje?class=${classroom.id}`}
                        className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-muted-foreground hover:text-foreground"
                      >
                        Sesje
                        <ArrowRight className="h-2.5 w-2.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(classroom)}
                        className={`inline-flex items-center gap-1 text-[9px] font-medium ${classroom.archived ? 'text-teal-600' : 'text-muted-foreground hover:text-red-600'}`}
                      >
                        {classroom.archived ? <ArchiveRestore className="h-3 w-3" /> : <Archive className="h-3 w-3" />}
                        {classroom.archived ? 'Przywróć' : 'Archiwizuj'}
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={UsersRound}
          title="Brak klas dla wybranych filtrów"
          description="Dodaj pierwszą klasę pilotażową lub zmień filtr szkoły. Kod dostępu zostanie wygenerowany automatycznie."
          action={<Button onClick={openAdd}><Plus className="h-4 w-4" /> Dodaj klasę</Button>}
          className="mt-4"
        />
      )}

      <Dialog
        open={dialogMode !== null}
        onClose={() => { setDialogMode(null); setEditing(null) }}
        title={dialogMode === 'edit' ? `Edytuj klasę ${editing?.name ?? ''}` : 'Dodaj nową klasę'}
        description="Klasa otrzyma unikalny kod dostępu. Uczniowie dołączą nim do sesji bez zakładania konta."
        footer={
          <>
            <Button variant="ghost" onClick={() => { setDialogMode(null); setEditing(null) }}>Anuluj</Button>
            <Button onClick={form.handleSubmit(onSubmit)}>
              {dialogMode === 'edit' ? 'Zapisz zmiany' : 'Utwórz klasę'}
            </Button>
          </>
        }
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field label="Szkoła" htmlFor="class-school" className="sm:col-span-2" error={form.formState.errors.schoolId?.message}>
            <Select id="class-school" {...form.register('schoolId')}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>{school.id} · {school.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Nazwa klasy" htmlFor="class-name" error={form.formState.errors.name?.message}>
            <Input id="class-name" placeholder="np. 6A" {...form.register('name')} aria-invalid={Boolean(form.formState.errors.name)} />
          </Field>
          <Field label="Poziom edukacyjny" htmlFor="class-level" error={form.formState.errors.level?.message}>
            <Select id="class-level" {...form.register('level')}>
              {(Object.keys(levelLabels) as EducationLevel[]).map((level) => (
                <option key={level} value={level}>{levelLabels[level]}</option>
              ))}
            </Select>
          </Field>
          <Field label="Orientacyjna liczebność" htmlFor="class-size" error={form.formState.errors.size?.message}>
            <Input id="class-size" type="number" min={1} max={40} {...form.register('size', { valueAsNumber: true })} />
          </Field>
          <Field label="Kod dostępu" hint="Generowany automatycznie">
            <div className="flex h-10 items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3">
              <span className="font-mono text-[12px] font-semibold tracking-[0.06em]">{editing?.code ?? 'NUM-NOWA-2027'}</span>
              {editing ? (
                <button
                  type="button"
                  onClick={() => {
                    const code = regenerateClassCode(editing.id)
                    if (code) {
                      setEditing({ ...editing, code })
                      setQrClass((current) => (current?.id === editing.id ? { ...current, code } : current))
                      toast({ title: 'Wygenerowano nowy kod', description: code, variant: 'success' })
                    }
                  }}
                  className="inline-flex items-center gap-1 text-[8px] font-semibold text-primary hover:underline"
                >
                  <RefreshCcw className="h-2.5 w-2.5" /> Nowy
                </button>
              ) : null}
            </div>
          </Field>
          <Field label="Notatka" htmlFor="class-note" optional className="sm:col-span-2" error={form.formState.errors.note?.message}>
            <Textarea id="class-note" placeholder="Np. grupa rozszerzona, sala 12, czwartki…" {...form.register('note')} />
          </Field>
          <p className="text-[9px] leading-4 text-muted-foreground sm:col-span-2">
            Nie zbieramy imion ani adresów e-mail uczniów. Liczebność jest orientacyjna i służy do planowania sesji.
          </p>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(qrClass)}
        onClose={() => setQrClass(null)}
        title={`Kod QR · ${qrClass?.name ?? ''}`}
        description="Uczniowie mogą zeskanować kod telefonem i przejść do ekranu dołączania."
        size="sm"
        footer={
          qrClass ? (
            <>
              <Button
                variant="outline"
                onClick={async () => {
                  const success = await copyToClipboard(qrClass.code)
                  toast({ title: success ? 'Skopiowano kod' : 'Kopiowanie niedostępne', description: qrClass.code, variant: success ? 'success' : 'error' })
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Kopiuj kod
              </Button>
              <Button onClick={() => setQrClass(null)}>Zamknij</Button>
            </>
          ) : null
        }
      >
        {qrClass ? (
          <div className="flex flex-col items-center">
            <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
              <QRCodeSVG value={joinUrl(qrClass)} size={180} level="M" marginSize={2} aria-label={`Kod QR dołączania do klasy ${qrClass.name}`} />
            </div>
            <p className="mt-4 font-mono text-lg font-semibold tracking-[0.1em]">{qrClass.code}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Kod jest ważny dla tej klasy w demonstratorze.</p>
            <p className="mt-3 max-w-xs break-all rounded border border-border bg-muted/40 p-2 text-center text-[8px] text-muted-foreground">
              {joinUrl(qrClass)}
            </p>
            <p className="mt-3 text-center text-[9px] leading-4 text-muted-foreground">
              QR prowadzi do ekranu dołączania. Nie zawiera danych uczniów.
            </p>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(historyClass)}
        onClose={() => setHistoryClass(null)}
        title={`Historia sesji · ${historyClass?.name ?? ''}`}
        description="Wszystkie sesje powiązane z klasą. Dane demonstracyjne i bieżące."
        size="lg"
        footer={
          historyClass ? (
            <Link to={`/panel/sesje?class=${historyClass.id}`} className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-xs font-semibold text-white">
              Otwórz sesje klasy
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null
        }
      >
        {historyClass ? (
          <HistoryTable classId={historyClass.id} />
        ) : null}
      </Dialog>

      <Dialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        title={
          archiveTarget?.archived
            ? `Przywrócić klasę ${archiveTarget?.name}?`
            : `Archiwizować klasę ${archiveTarget?.name}?`
        }
        description={
          archiveTarget?.archived
            ? 'Klasa wróci do aktywnych. Jej sesje i statystyki pozostaną dostępne.'
            : 'Klasa zniknie z aktywnych widoków, ale historia sesji i dane pozostaną w systemie. Możesz ją przywrócić w każdej chwili.'
        }
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setArchiveTarget(null)}>Anuluj</Button>
            <Button
              variant={archiveTarget?.archived ? 'default' : 'danger'}
              onClick={() => {
                if (!archiveTarget) return
                archiveClass(archiveTarget.id, !archiveTarget.archived)
                toast({
                  title: archiveTarget.archived ? 'Klasa przywrócona' : 'Klasa zarchiwizowana',
                  description: archiveTarget.name,
                  variant: 'success',
                })
                setArchiveTarget(null)
              }}
            >
              {archiveTarget?.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
              {archiveTarget?.archived ? 'Przywróć klasę' : 'Archiwizuj klasę'}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-2 rounded-lg border border-gold/30 bg-gold-50/50 p-3 text-[10px] leading-4 text-muted-foreground dark:border-gold-700/40 dark:bg-gold-700/10">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
          Archiwizacja nie usuwa danych sesji ani zdarzeń telemetrycznych. Dane można wyczyścić osobno w
          ustawieniach.
        </div>
      </Dialog>
    </div>
  )
}

function HistoryTable({ classId }: { classId: string }) {
  const { sessions } = useData()
  const classSessions = sessions
    .filter((session) => session.classId === classId)
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  if (!classSessions.length) {
    return (
      <EmptyState
        icon={History}
        title="Brak sesji dla tej klasy"
        description="Utwórz sesję treningową, aby zobaczyć historię i statystyki."
        className="py-8"
      />
    )
  }
  return (
    <div className="max-h-[420px] overflow-auto scrollbar-thin">
      <table className="w-full min-w-[520px] text-left text-[10px]">
        <thead className="sticky top-0 bg-muted/80 text-[8px] uppercase tracking-[0.08em] text-muted-foreground backdrop-blur">
          <tr>
            <th className="px-3 py-2 font-semibold">Sesja</th>
            <th className="px-3 py-2 font-semibold">Data</th>
            <th className="px-3 py-2 text-right font-semibold">Próby</th>
            <th className="px-3 py-2 text-right font-semibold">Poprawne</th>
            <th className="px-3 py-2 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {classSessions.map((session) => (
            <tr key={session.id}>
              <td className="px-3 py-2.5 font-medium">{session.name}</td>
              <td className="px-3 py-2.5 text-muted-foreground">{formatDate(session.date)}</td>
              <td className="px-3 py-2.5 text-right font-mono">{formatNumber(session.attempts)}</td>
              <td className="px-3 py-2.5 text-right font-mono">{formatNumber(session.correct)}</td>
              <td className="px-3 py-2.5">
                <Badge variant={session.status === 'completed' ? 'success' : session.status === 'active' ? 'teal' : 'neutral'} className="text-[8px]">
                  {session.status === 'completed' ? 'zakończona' : session.status === 'active' ? 'aktywna' : 'zaplanowana'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 px-1 text-[8px] text-muted-foreground">
        {classSessions.length} {pluralPl(classSessions.length, 'sesja', 'sesje', 'sesji')} · dane demonstracyjne
      </p>
    </div>
  )
}