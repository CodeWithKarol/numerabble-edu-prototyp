import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Classroom,
  DataSource,
  ErrorBreakdown,
  GameMode,
  JoinContext,
  LearningGoal,
  School,
  SessionStatus,
  SessionType,
  TrainingSession,
  TelemetryEvent,
} from '../types'
import {
  allDemoSessions,
  demoClasses,
  demoSchools,
  getClassroom,
} from '../data/demo'
import { telemetryService } from '../services/telemetry'
import { uid } from '../lib/utils'

const DATA_KEY = 'numerabble.edu.demo-data.v1'
const SOURCE_KEY = 'numerabble.edu.data-source.v1'
const JOIN_KEY = 'numerabble.edu.join-context.v1'

interface DemoStore {
  version: number
  classes: Classroom[]
  sessions: TrainingSession[]
}

interface NewClassInput {
  schoolId: string
  name: string
  level: Classroom['level']
  size: number
  note?: string
}

interface NewSessionInput {
  classId: string
  name: string
  date: string
  type: SessionType
  durationMinutes: number
  mode: GameMode
  timeLimitSeconds: number | null
  goal: LearningGoal
}

interface DataContextValue {
  schools: School[]
  classes: Classroom[]
  sessions: TrainingSession[]
  liveEvents: TelemetryEvent[]
  dataSource: DataSource
  setDataSource: (source: DataSource) => void
  addClass: (input: NewClassInput) => Classroom
  updateClass: (id: string, changes: Partial<Classroom>) => void
  archiveClass: (id: string, archived: boolean) => void
  regenerateClassCode: (id: string) => string
  addSession: (input: NewSessionInput) => TrainingSession
  updateSession: (id: string, changes: Partial<TrainingSession>) => void
  startSession: (id: string) => void
  endSession: (id: string) => void
  deleteSession: (id: string) => void
  joinContext: JoinContext | null
  setJoinContext: (context: JoinContext | null) => void
  resolveGameContext: () => JoinContext
  clearLiveData: () => void
  resetDemoData: () => void
  getSchool: (id: string) => School | undefined
  getClass: (id: string) => Classroom | undefined
}

const DataContext = createContext<DataContextValue | null>(null)

function seededStore(): DemoStore {
  return {
    version: 2,
    classes: demoClasses.map((item) => ({ ...item })),
    sessions: allDemoSessions.map((item) => ({ ...item, errors: { ...item.errors } })),
  }
}

function loadStore(): DemoStore {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    if (!raw) {
      const seeded = seededStore()
      localStorage.setItem(DATA_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw) as DemoStore
    if (parsed.version !== 2 || !Array.isArray(parsed.classes) || !Array.isArray(parsed.sessions)) {
      throw new Error('Invalid or outdated store')
    }
    return parsed
  } catch {
    const seeded = seededStore()
    localStorage.setItem(DATA_KEY, JSON.stringify(seeded))
    return seeded
  }
}

function saveStore(store: DemoStore) {
  localStorage.setItem(DATA_KEY, JSON.stringify(store))
}

function randomCode(alphabet: string, length: number) {
  return Array.from({ length }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
}

function makeClassCode(name: string, existing: Classroom[]) {
  const safe = name
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/Ł/g, 'L')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8)
  const base = `NUM-${safe || 'KLASA'}-2027`
  if (!existing.some((item) => item.code === base)) return base
  let index = 2
  while (existing.some((item) => item.code === `${base}-${index}`)) index += 1
  return `${base}-${index}`
}

function makeSessionCode(existing: TrainingSession[]) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  do {
    code = `S-${randomCode(alphabet, 4)}`
  } while (existing.some((session) => session.joinCode === code))
  return code
}

const zeroErrors = (): ErrorBreakdown => ({
  operation_order_error: 0,
  division_remainder_error: 0,
  invalid_zero_operation: 0,
  incorrect_result: 0,
  invalid_equation_construction: 0,
  other_error: 0,
})

function roundForType(type: SessionType): 1 | 2 | 3 | 4 | 5 {
  if (type === 'Sesja pomiarowa' || type === 'Lekcja pokazowa') return 1
  if (type === 'Sesja finałowa') return 5
  if (type === 'Mini-turniej') return 4
  return 3
}

function aggregateSessionEvents(sessionId: string, events: TelemetryEvent[]) {
  const moves = events.filter((event) => event.sessionId === sessionId && event.type === 'move_submitted')
  const correctMoves = moves.filter((move) => move.correct)
  const durations = correctMoves
    .map((move) => move.moveDurationMs)
    .filter((value): value is number => typeof value === 'number')
  const errors = zeroErrors()
  for (const event of events) {
    if (event.sessionId !== sessionId || event.type !== 'equation_incorrect') continue
    if (event.errorCategory && event.errorCategory in errors) errors[event.errorCategory] += 1
  }
  return {
    attempts: moves.length,
    correct: correctMoves.length,
    orderAttempts: moves.filter((move) => move.usesOrderOfOperations).length,
    orderCorrect: correctMoves.filter((move) => move.usesOrderOfOperations).length,
    avgTimeSeconds: durations.length
      ? Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length / 1000)
      : 0,
    reversedCount: correctMoves.filter((move) => move.reversed).length,
    errors,
    stations: new Set(moves.map((move) => move.stationId)).size,
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<DemoStore>(loadStore)
  const [liveEvents, setLiveEvents] = useState<TelemetryEvent[]>(() => telemetryService.getAll())
  const [dataSource, setDataSourceState] = useState<DataSource>(() => {
    const stored = localStorage.getItem(SOURCE_KEY)
    return stored === 'live' ? 'live' : 'demo'
  })
  const [joinContext, setJoinContextState] = useState<JoinContext | null>(() => {
    try {
      const raw = localStorage.getItem(JOIN_KEY)
      return raw ? (JSON.parse(raw) as JoinContext) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    const unsubscribe = telemetryService.subscribe(setLiveEvents)
    return unsubscribe
  }, [])

  const persist = useCallback((next: DemoStore) => {
    setStore(next)
    saveStore(next)
  }, [])

  const setDataSource = useCallback((source: DataSource) => {
    setDataSourceState(source)
    localStorage.setItem(SOURCE_KEY, source)
  }, [])

  const setJoinContext = useCallback((context: JoinContext | null) => {
    setJoinContextState(context)
    if (context) localStorage.setItem(JOIN_KEY, JSON.stringify(context))
    else localStorage.removeItem(JOIN_KEY)
  }, [])

  const addClass = useCallback(
    (input: NewClassInput) => {
      const classroom: Classroom = {
        id: uid('cls'),
        schoolId: input.schoolId,
        name: input.name.trim(),
        level: input.level,
        size: input.size,
        code: makeClassCode(input.name.trim(), store.classes),
        createdAt: new Date().toISOString(),
        archived: false,
        note: input.note?.trim() || undefined,
      }
      persist({ ...store, classes: [...store.classes, classroom] })
      return classroom
    },
    [persist, store],
  )

  const updateClass = useCallback(
    (id: string, changes: Partial<Classroom>) => {
      persist({
        ...store,
        classes: store.classes.map((item) => (item.id === id ? { ...item, ...changes } : item)),
      })
    },
    [persist, store],
  )

  const archiveClass = useCallback(
    (id: string, archived: boolean) => {
      updateClass(id, { archived })
    },
    [updateClass],
  )

  const regenerateClassCode = useCallback(
    (id: string) => {
      const classroom = store.classes.find((item) => item.id === id)
      if (!classroom) return ''
      const code = makeClassCode(`${classroom.name}-${Math.random().toString(36).slice(2, 4)}`, store.classes)
      updateClass(id, { code })
      return code
    },
    [store.classes, updateClass],
  )

  const addSession = useCallback(
    (input: NewSessionInput) => {
      const classroom = getClassroom(store.classes, input.classId)
      if (!classroom) throw new Error('Nie znaleziono klasy')
      const session: TrainingSession = {
        id: uid('ses'),
        schoolId: classroom.schoolId,
        classId: classroom.id,
        name: input.name.trim(),
        date: new Date(input.date).toISOString(),
        type: input.type,
        status: 'planned',
        mode: input.mode,
        durationMinutes: input.durationMinutes,
        timeLimitSeconds: input.timeLimitSeconds,
        goal: input.goal,
        joinCode: makeSessionCode(store.sessions),
        stations: 0,
        attempts: 0,
        correct: 0,
        orderAttempts: 0,
        orderCorrect: 0,
        avgTimeSeconds: 0,
        reversedCount: 0,
        errors: zeroErrors(),
        round: roundForType(input.type),
        demo: false,
      }
      persist({ ...store, sessions: [session, ...store.sessions] })
      return session
    },
    [persist, store],
  )

  const updateSession = useCallback(
    (id: string, changes: Partial<TrainingSession>) => {
      persist({
        ...store,
        sessions: store.sessions.map((item) => (item.id === id ? { ...item, ...changes } : item)),
      })
    },
    [persist, store],
  )

  const startSession = useCallback(
    (id: string) => {
      const session = store.sessions.find((item) => item.id === id)
      if (!session) return
      const classroom = store.classes.find((item) => item.id === session.classId)
      const nextStatus: SessionStatus = 'active'
      persist({
        ...store,
        sessions: store.sessions.map((item) =>
          item.id === id
            ? { ...item, status: nextStatus, startedAt: new Date().toISOString(), endedAt: undefined }
            : item,
        ),
      })
      if (classroom) {
        setJoinContext({
          schoolId: session.schoolId,
          classId: session.classId,
          className: classroom.name,
          classCode: classroom.code,
          sessionId: session.id,
          sessionName: session.name,
          stationId: 'ST-NAUCZYCIEL',
          joinedAt: new Date().toISOString(),
        })
      }
      telemetryService.record('session_started', {
        schoolId: session.schoolId,
        classId: session.classId,
        className: classroom?.name ?? 'Klasa',
        sessionId: session.id,
        sessionName: session.name,
        stationId: 'ST-NAUCZYCIEL',
        mode: session.mode,
      })
      setDataSource('live')
    },
    [persist, setDataSource, setJoinContext, store],
  )

  const endSession = useCallback(
    (id: string) => {
      const session = store.sessions.find((item) => item.id === id)
      if (!session) return
      const allEvents = telemetryService.getAll()
      const stats = aggregateSessionEvents(id, allEvents)
      const classroom = store.classes.find((item) => item.id === session.classId)
      persist({
        ...store,
        sessions: store.sessions.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'completed',
                endedAt: new Date().toISOString(),
                ...stats,
              }
            : item,
        ),
      })
      telemetryService.record('session_completed', {
        schoolId: session.schoolId,
        classId: session.classId,
        className: classroom?.name ?? 'Klasa',
        sessionId: session.id,
        sessionName: session.name,
        stationId: 'ST-NAUCZYCIEL',
        mode: session.mode,
      })
      if (joinContext?.sessionId === id) setJoinContext(null)
      setDataSource('live')
    },
    [joinContext?.sessionId, persist, setDataSource, setJoinContext, store],
  )

  const deleteSession = useCallback(
    (id: string) => {
      persist({ ...store, sessions: store.sessions.filter((item) => item.id !== id) })
    },
    [persist, store],
  )

  const resolveGameContext = useCallback((): JoinContext => {
    if (joinContext) {
      const session = store.sessions.find((item) => item.id === joinContext.sessionId)
      if (!session || session.status === 'active' || session.status === 'planned') return joinContext
      if (session.status === 'completed') {
        // Keep the transient station but move to free play after the session ends.
        return {
          ...joinContext,
          sessionId: `${joinContext.sessionId}-free`,
          sessionName: `${joinContext.sessionName} (trening po sesji)`,
        }
      }
    }
    const active = store.sessions
      .filter((session) => session.status === 'active')
      .sort((a, b) => new Date(b.startedAt ?? b.date).getTime() - new Date(a.startedAt ?? a.date).getTime())[0]
    if (active) {
      const classroom = store.classes.find((item) => item.id === active.classId)
      return {
        schoolId: active.schoolId,
        classId: active.classId,
        className: classroom?.name ?? 'Klasa',
        classCode: classroom?.code ?? '',
        sessionId: active.id,
        sessionName: active.name,
        stationId: 'ST-NAUCZYCIEL',
        joinedAt: new Date().toISOString(),
      }
    }
    const demoClass = store.classes.find((item) => item.id === 'cls-sp01-6a') ?? store.classes[0]
    return {
      schoolId: demoClass?.schoolId ?? 'SP-01',
      classId: demoClass?.id ?? 'demo-class',
      className: demoClass?.name ?? '6A',
      classCode: demoClass?.code ?? 'NUM-6A-2027',
      sessionId: 'demo-session',
      sessionName: 'Trening demonstracyjny (prototyp)',
      stationId: 'ST-07',
      joinedAt: new Date().toISOString(),
    }
  }, [joinContext, store.classes, store.sessions])

  const clearLiveData = useCallback(() => {
    telemetryService.clear()
    setJoinContext(null)
  }, [setJoinContext])

  const resetDemoData = useCallback(() => {
    const seeded = seededStore()
    persist(seeded)
    telemetryService.clear()
    setJoinContext(null)
    setDataSource('demo')
  }, [persist, setDataSource, setJoinContext])

  const getSchool = useCallback((id: string) => demoSchools.find((school) => school.id === id), [])
  const getClass = useCallback((id: string) => store.classes.find((item) => item.id === id), [store.classes])

  const value = useMemo<DataContextValue>(
    () => ({
      schools: demoSchools,
      classes: store.classes,
      sessions: store.sessions,
      liveEvents,
      dataSource,
      setDataSource,
      addClass,
      updateClass,
      archiveClass,
      regenerateClassCode,
      addSession,
      updateSession,
      startSession,
      endSession,
      deleteSession,
      joinContext,
      setJoinContext,
      resolveGameContext,
      clearLiveData,
      resetDemoData,
      getSchool,
      getClass,
    }),
    [
      store.classes,
      store.sessions,
      liveEvents,
      dataSource,
      setDataSource,
      addClass,
      updateClass,
      archiveClass,
      regenerateClassCode,
      addSession,
      updateSession,
      startSession,
      endSession,
      deleteSession,
      joinContext,
      setJoinContext,
      resolveGameContext,
      clearLiveData,
      resetDemoData,
      getSchool,
      getClass,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used within DataProvider')
  return context
}