import type {
  Classroom,
  DashboardFilters,
  ErrorBreakdown,
  School,
  TelemetryEvent,
  TrainingSession,
} from '../types'

const BASE_DATE = Date.UTC(2026, 10, 2, 8, 0, 0)
const ROUND_DAYS = [1, 4, 7, 10, 13]
const ROUND_SHARES = [0.14, 0.18, 0.21, 0.22, 0.25]
const ROUND_ORDER = [0.64, 0.715, 0.78, 0.845, 0.89]
const ROUND_ACCURACY = [0.71, 0.755, 0.8, 0.84, 0.88]
const ROUND_TIME = [98, 85, 72, 61, 54]
const ROUND_REVERSED = [0.11, 0.195, 0.28, 0.35, 0.42]
const ROUND_ERROR_SHARES: Record<number, Omit<ErrorBreakdown, 'other_error'>> = {
  1: {
    operation_order_error: 0.32,
    division_remainder_error: 0.12,
    invalid_zero_operation: 0.09,
    incorrect_result: 0.27,
    invalid_equation_construction: 0.14,
  },
  2: {
    operation_order_error: 0.37,
    division_remainder_error: 0.16,
    invalid_zero_operation: 0.08,
    incorrect_result: 0.23,
    invalid_equation_construction: 0.1,
  },
  3: {
    operation_order_error: 0.34,
    division_remainder_error: 0.22,
    invalid_zero_operation: 0.08,
    incorrect_result: 0.22,
    invalid_equation_construction: 0.08,
  },
  4: {
    operation_order_error: 0.31,
    division_remainder_error: 0.24,
    invalid_zero_operation: 0.07,
    incorrect_result: 0.24,
    invalid_equation_construction: 0.08,
  },
  5: {
    operation_order_error: 0.29,
    division_remainder_error: 0.23,
    invalid_zero_operation: 0.07,
    incorrect_result: 0.25,
    invalid_equation_construction: 0.1,
  },
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(value: string) {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function splitTotal(total: number, shares: number[]) {
  const result = shares.slice(0, -1).map((share) => Math.floor(total * share))
  result.push(total - result.reduce((sum, value) => sum + value, 0))
  return result
}

function joinCode(seed: string, round: number) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let hash = hashString(`${seed}-${round}`)
  let code = ''
  for (let i = 0; i < 4; i += 1) {
    code += alphabet[hash % alphabet.length]
    hash = Math.floor(hash / alphabet.length) + 17
  }
  return `S-${code}`
}

export const demoSchools: School[] = [
  {
    id: 'SP-01',
    name: 'Szkoła Podstawowa nr 1 (demo)',
    shortName: 'SP nr 1',
    city: 'Kraków',
    type: 'primary',
    coordinator: 'Anna Kowalska',
    status: 'completed',
    completedAt: '2026-11-15T14:00:00.000Z',
  },
  {
    id: 'SP-02',
    name: 'Szkoła Podstawowa nr 2 (demo)',
    shortName: 'SP nr 2',
    city: 'Wrocław',
    type: 'primary',
    coordinator: 'Marek Zieliński',
    status: 'completed',
    completedAt: '2026-11-15T12:30:00.000Z',
  },
  {
    id: 'LO-01',
    name: 'Liceum Ogólnokształcące nr 1 (demo)',
    shortName: 'LO nr 1',
    city: 'Poznań',
    type: 'secondary',
    coordinator: 'Ewa Lewandowska',
    status: 'completed',
    completedAt: '2026-11-14T15:00:00.000Z',
  },
  {
    id: 'LO-02',
    name: 'Liceum Ogólnokształcące nr 2 (demo)',
    shortName: 'LO nr 2',
    city: 'Gdańsk',
    type: 'secondary',
    coordinator: 'Paweł Kaczmarek',
    status: 'completed',
    completedAt: '2026-11-15T11:00:00.000Z',
  },
]

const classSeeds = [
  { id: 'cls-sp01-6a', schoolId: 'SP-01', name: '6A', level: '6' as const, size: 24, total: 580, offset: 0 },
  { id: 'cls-sp01-7b', schoolId: 'SP-01', name: '7B', level: '7' as const, size: 23, total: 600, offset: 1 },
  { id: 'cls-sp02-5a', schoolId: 'SP-02', name: '5A', level: '5' as const, size: 25, total: 620, offset: 2 },
  { id: 'cls-sp02-8c', schoolId: 'SP-02', name: '8C', level: '8' as const, size: 22, total: 640, offset: 3 },
  { id: 'cls-lo01-1a', schoolId: 'LO-01', name: '1A', level: 'LO-1' as const, size: 28, total: 600, offset: 4 },
  { id: 'cls-lo01-2b', schoolId: 'LO-01', name: '2B', level: 'LO-2' as const, size: 26, total: 620, offset: 5 },
  { id: 'cls-lo02-1c', schoolId: 'LO-02', name: '1C', level: 'LO-1' as const, size: 27, total: 560, offset: 6 },
  { id: 'cls-lo02-3a', schoolId: 'LO-02', name: '3A', level: 'LO-3' as const, size: 25, total: 630, offset: 7 },
]

export const demoClasses: Classroom[] = classSeeds.map((seed) => ({
  id: seed.id,
  schoolId: seed.schoolId,
  name: seed.name,
  level: seed.level,
  size: seed.size,
  code: `NUM-${seed.name}-2027`,
  createdAt: new Date(Date.UTC(2026, 9, 22, 10, seed.offset)).toISOString(),
  archived: false,
}))

const sessionNames = [
  { name: 'Sesja startowa — diagnoza', type: 'Sesja pomiarowa' as const, goal: 'Kolejność działań' as const, duration: 20 },
  { name: 'Rozgrzewka — kolejność działań', type: 'Rozgrzewka matematyczna' as const, goal: 'Kolejność działań' as const, duration: 15 },
  { name: 'Trening — dzielenie bez reszty', type: 'Trening indywidualny' as const, goal: 'Dzielenie bez reszty' as const, duration: 15 },
  { name: 'Mini-turniej klasowy', type: 'Mini-turniej' as const, goal: 'Strategia i optymalizacja ruchów' as const, duration: 30 },
  { name: 'Sesja finałowa — pomiar', type: 'Sesja finałowa' as const, goal: 'Kolejność działań' as const, duration: 20 },
]

export const demoSessions: TrainingSession[] = classSeeds.flatMap((classSeed) => {
  const rng = mulberry32(hashString(classSeed.id))
  const correctByRound = splitTotal(classSeed.total, ROUND_SHARES)
  return sessionNames.map((definition, index) => {
    const round = (index + 1) as 1 | 2 | 3 | 4 | 5
    const correct = correctByRound[index]
    const variation = index === 0 || index === 4 ? 0 : (rng() - 0.5) * 0.025
    const accuracy = Math.min(0.94, Math.max(0.62, ROUND_ACCURACY[index] + variation))
    const attempts = Math.round(correct / accuracy)
    const orderAttempts = Math.round(attempts * (0.54 + rng() * 0.06))
    const orderRate = Math.min(
      0.96,
      Math.max(0.55, ROUND_ORDER[index] + (index === 0 || index === 4 ? 0 : (rng() - 0.5) * 0.025)),
    )
    const orderCorrect = Math.round(orderAttempts * orderRate)
    const reversedShare = Math.min(
      0.6,
      Math.max(0.05, ROUND_REVERSED[index] + (index === 0 || index === 4 ? 0 : (rng() - 0.5) * 0.02)),
    )
    const reversedCount = Math.round(correct * reversedShare)
    const averageTime = Math.round(ROUND_TIME[index] + (index === 0 || index === 4 ? 0 : (rng() - 0.5) * 6))
    const errorTotal = Math.max(1, attempts - correct)
    const shares = ROUND_ERROR_SHARES[round]
    const errors: ErrorBreakdown = {
      operation_order_error: Math.round(errorTotal * shares.operation_order_error),
      division_remainder_error: Math.round(errorTotal * shares.division_remainder_error),
      invalid_zero_operation: Math.round(errorTotal * shares.invalid_zero_operation),
      incorrect_result: Math.round(errorTotal * shares.incorrect_result),
      invalid_equation_construction: Math.round(errorTotal * shares.invalid_equation_construction),
      other_error: 0,
    }
    errors.other_error =
      errorTotal -
      errors.operation_order_error -
      errors.division_remainder_error -
      errors.invalid_zero_operation -
      errors.incorrect_result -
      errors.invalid_equation_construction

    const date = new Date(
      BASE_DATE + (ROUND_DAYS[index] - 1 + (classSeed.offset % 2)) * 86400000 + classSeed.offset * 25 * 60000,
    )
    const stations = Math.max(12, Math.round(classSeed.size * (0.78 + rng() * 0.14)))
    return {
      id: `ses-${classSeed.id}-${round}`,
      schoolId: classSeed.schoolId,
      classId: classSeed.id,
      name: definition.name,
      date: date.toISOString(),
      type: definition.type,
      status: 'completed',
      mode: round === 4 ? 'Sesja szkolna' : round === 2 ? 'Gra w parze' : 'Sesja szkolna',
      durationMinutes: definition.duration,
      timeLimitSeconds: round === 4 ? 180 : null,
      goal: definition.goal,
      joinCode: joinCode(classSeed.id, round),
      stations,
      attempts,
      correct,
      orderAttempts,
      orderCorrect,
      avgTimeSeconds: averageTime,
      reversedCount,
      errors,
      round,
      startedAt: date.toISOString(),
      endedAt: new Date(date.getTime() + definition.duration * 60000).toISOString(),
      demo: true,
    }
  })
})

// Two upcoming, planned sessions make the "planned" state visible in the demo.
export const demoPlannedSessions: TrainingSession[] = [
  {
    id: 'ses-sp01-6a-spring',
    schoolId: 'SP-01',
    classId: 'cls-sp01-6a',
    name: 'Lekcja pokazowa — wiosna 2027',
    date: '2027-02-17T09:00:00.000Z',
    type: 'Lekcja pokazowa',
    status: 'planned',
    mode: 'Sesja szkolna',
    durationMinutes: 45,
    timeLimitSeconds: null,
    goal: 'Liczenie w pamięci',
    joinCode: 'S-9K3M',
    stations: 0,
    attempts: 0,
    correct: 0,
    orderAttempts: 0,
    orderCorrect: 0,
    avgTimeSeconds: 0,
    reversedCount: 0,
    errors: {
      operation_order_error: 0,
      division_remainder_error: 0,
      invalid_zero_operation: 0,
      incorrect_result: 0,
      invalid_equation_construction: 0,
      other_error: 0,
    },
    round: 1,
    demo: true,
    note: 'Sesja demonstracyjna gotowa do uruchomienia.',
  },
  {
    id: 'ses-lo01-1a-spring',
    schoolId: 'LO-01',
    classId: 'cls-lo01-1a',
    name: 'Trening strategiczny — wiosna 2027',
    date: '2027-02-18T11:30:00.000Z',
    type: 'Trening indywidualny',
    status: 'planned',
    mode: 'Sesja szkolna',
    durationMinutes: 15,
    timeLimitSeconds: null,
    goal: 'Strategia i optymalizacja ruchów',
    joinCode: 'S-4F2K',
    stations: 0,
    attempts: 0,
    correct: 0,
    orderAttempts: 0,
    orderCorrect: 0,
    avgTimeSeconds: 0,
    reversedCount: 0,
    errors: {
      operation_order_error: 0,
      division_remainder_error: 0,
      invalid_zero_operation: 0,
      incorrect_result: 0,
      invalid_equation_construction: 0,
      other_error: 0,
    },
    round: 2,
    demo: true,
    note: 'Sesja demonstracyjna gotowa do uruchomienia.',
  },
]

export const allDemoSessions = [...demoSessions, ...demoPlannedSessions]

export function getSchool(schools: School[], schoolId: string) {
  return schools.find((school) => school.id === schoolId)
}

export function getClassroom(classes: Classroom[], classId: string) {
  return classes.find((classroom) => classroom.id === classId)
}

export function classLabel(classes: Classroom[], classId: string) {
  const classroom = getClassroom(classes, classId)
  if (!classroom) return 'Nieznana klasa'
  return `${classroom.name}`
}

export function filterSessions(
  sessions: TrainingSession[],
  classes: Classroom[],
  filters: DashboardFilters,
) {
  const completedDates = sessions
    .filter((session) => session.status === 'completed')
    .map((session) => new Date(session.date).getTime())
  const referenceTime = completedDates.length ? Math.max(...completedDates) : Date.now()
  return sessions.filter((session) => {
    if (filters.schoolId !== 'all' && session.schoolId !== filters.schoolId) return false
    if (filters.classId !== 'all' && session.classId !== filters.classId) return false
    if (filters.sessionId !== 'all' && session.id !== filters.sessionId) return false
    if (filters.phase === 'start' && session.round !== 1) return false
    if (filters.phase === 'final' && session.round !== 5) return false
    if (filters.period !== 'all') {
      if (session.status !== 'completed') return false
      const days = filters.period === '7d' ? 7 : 14
      const sessionDate = new Date(session.date).getTime()
      if (sessionDate < referenceTime - days * 86400000 || sessionDate > referenceTime) return false
    }
    if (filters.classId === 'all' && classes.find((item) => item.id === session.classId)?.archived) return false
    return true
  })
}

export interface DemoMetrics {
  correct: number
  attempts: number
  accuracy: number | null
  orderCorrectness: number | null
  baselineOrder: number | null
  orderChange: number | null
  avgTime: number | null
  baselineTime: number | null
  timeChange: number | null
  reversedShare: number | null
  baselineReversed: number | null
  reversedChange: number | null
  completedSessions: number
  totalSessions: number
  activeSessions: number
  plannedSessions: number
  pilotCompletion: number | null
  classesCompleted: number
  classesTotal: number
  errors: ErrorBreakdown
  errorTotal: number
  roundSeries: {
    round: number
    label: string
    order: number | null
    avgTime: number | null
    reversed: number | null
    accuracy: number | null
    correct: number
  }[]
  classActivity: {
    classId: string
    name: string
    schoolId: string
    correct: number
    accuracy: number | null
    sessions: number
  }[]
  startFinal: {
    label: string
    start: number | null
    final: number | null
    unit: string
  }[]
  heatmap: { day: number; schoolId: string; value: number }[]
  equationsChange: number | null
}

function aggregate(sessions: TrainingSession[]) {
  const completed = sessions.filter((session) => session.status === 'completed')
  const correct = completed.reduce((sum, session) => sum + session.correct, 0)
  const attempts = completed.reduce((sum, session) => sum + session.attempts, 0)
  const orderAttempts = completed.reduce((sum, session) => sum + session.orderAttempts, 0)
  const orderCorrect = completed.reduce((sum, session) => sum + session.orderCorrect, 0)
  const reversed = completed.reduce((sum, session) => sum + session.reversedCount, 0)
  const timeWeighted = completed.reduce((sum, session) => sum + session.avgTimeSeconds * session.correct, 0)
  return {
    correct,
    attempts,
    orderRate: orderAttempts ? (orderCorrect / orderAttempts) * 100 : null,
    accuracy: attempts ? (correct / attempts) * 100 : null,
    avgTime: correct ? timeWeighted / correct : null,
    reversedShare: correct ? (reversed / correct) * 100 : null,
  }
}

export function computeDemoMetrics(
  sessions: TrainingSession[],
  classes: Classroom[],
  schools: School[],
  filters: DashboardFilters,
): DemoMetrics {
  const relevant = filterSessions(sessions, classes, filters)
  const completed = relevant.filter((session) => session.status === 'completed')
  const overall = aggregate(completed)

  const rounds = [...new Set(completed.map((session) => session.round))].sort((a, b) => a - b)
  const latestRound = rounds.length ? Math.max(...rounds) : null
  const finalSessions = completed.filter((session) => session.round === latestRound)
  const startSessions = completed.filter((session) => session.round === Math.min(...rounds))

  const current = aggregate(finalSessions)
  const baseline = aggregate(startSessions)
  const hasComparison = rounds.length > 1 && finalSessions.length > 0 && startSessions.length > 0

  const latestPreviousRound = latestRound !== null && latestRound > 1 ? latestRound - 1 : null
  const previousSessions = latestPreviousRound
    ? completed.filter((session) => session.round === latestPreviousRound)
    : []
  const previous = aggregate(previousSessions)

  const errors = completed.reduce<ErrorBreakdown>(
    (total, session) => {
      total.operation_order_error += session.errors.operation_order_error
      total.division_remainder_error += session.errors.division_remainder_error
      total.invalid_zero_operation += session.errors.invalid_zero_operation
      total.incorrect_result += session.errors.incorrect_result
      total.invalid_equation_construction += session.errors.invalid_equation_construction
      total.other_error += session.errors.other_error
      return total
    },
    {
      operation_order_error: 0,
      division_remainder_error: 0,
      invalid_zero_operation: 0,
      incorrect_result: 0,
      invalid_equation_construction: 0,
      other_error: 0,
    },
  )
  const errorTotal = Object.values(errors).reduce((sum, value) => sum + value, 0)

  const roundSeries = rounds.map((round) => {
    const roundSessions = completed.filter((session) => session.round === round)
    const metrics = aggregate(roundSessions)
    return {
      round,
      label: `Runda ${round}`,
      order: metrics.orderRate,
      avgTime: metrics.avgTime,
      reversed: metrics.reversedShare,
      accuracy: metrics.accuracy,
      correct: metrics.correct,
    }
  })

  const classIds = [...new Set(relevant.map((session) => session.classId))]
  const classActivity = classIds
    .map((classId) => {
      const classroom = classes.find((item) => item.id === classId)
      const classSessions = completed.filter((session) => session.classId === classId)
      const metrics = aggregate(classSessions)
      return {
        classId,
        name: classroom?.name ?? 'Klasa',
        schoolId: classroom?.schoolId ?? '',
        correct: metrics.correct,
        accuracy: metrics.accuracy,
        sessions: classSessions.length,
      }
    })
    .sort((a, b) => b.correct - a.correct)

  const classesWithAllRounds = classIds.filter((classId) => {
    const roundsForClass = new Set(
      sessions
        .filter((session) => session.classId === classId && session.status === 'completed')
        .map((session) => session.round),
    )
    return [1, 2, 3, 4, 5].every((round) => roundsForClass.has(round as 1 | 2 | 3 | 4 | 5))
  }).length

  const pilotCompletion = classIds.length
    ? (classesWithAllRounds / classIds.length) * 100
    : null

  const heatmap: { day: number; schoolId: string; value: number }[] = []
  for (let day = 1; day <= 14; day += 1) {
    for (const school of schools) {
      if (filters.schoolId !== 'all' && school.id !== filters.schoolId) continue
      const dayStart = BASE_DATE + (day - 1) * 86400000
      const dayEnd = dayStart + 86400000
      const daySessions = completed.filter((session) => {
        const time = new Date(session.date).getTime()
        return session.schoolId === school.id && time >= dayStart && time < dayEnd
      })
      const value = daySessions.reduce((sum, session) => sum + session.attempts, 0)
      heatmap.push({ day, schoolId: school.id, value })
    }
  }

  const currentOrder = current.orderRate
  const baselineOrder = baseline.orderRate
  const currentTime = current.avgTime
  const baselineTime = baseline.avgTime
  const currentReversed = current.reversedShare
  const baselineReversed = baseline.reversedShare

  const equationsChange =
    hasComparison && previous.correct
      ? ((current.correct - previous.correct) / previous.correct) * 100
      : null
  const timeChange = hasComparison && baselineTime ? ((currentTime! - baselineTime) / baselineTime) * 100 : null

  return {
    correct: overall.correct,
    attempts: overall.attempts,
    accuracy: overall.accuracy,
    orderCorrectness: currentOrder,
    baselineOrder: hasComparison ? baselineOrder : null,
    orderChange: hasComparison && currentOrder !== null && baselineOrder !== null ? currentOrder - baselineOrder : null,
    avgTime: currentTime,
    baselineTime: hasComparison ? baselineTime : null,
    timeChange,
    reversedShare: currentReversed,
    baselineReversed: hasComparison ? baselineReversed : null,
    reversedChange:
      hasComparison && currentReversed !== null && baselineReversed !== null
        ? currentReversed - baselineReversed
        : null,
    completedSessions: completed.length,
    totalSessions: relevant.length,
    activeSessions: relevant.filter((session) => session.status === 'active').length,
    plannedSessions: relevant.filter((session) => session.status === 'planned').length,
    pilotCompletion,
    classesCompleted: classesWithAllRounds,
    classesTotal: classIds.length,
    errors,
    errorTotal,
    roundSeries,
    classActivity,
    startFinal: [
      { label: 'Kolejność działań', start: baselineOrder, final: currentOrder, unit: '%' },
      { label: 'Równania odwrócone', start: baselineReversed, final: currentReversed, unit: '%' },
      { label: 'Ogólna poprawność', start: baseline.accuracy, final: current.accuracy, unit: '%' },
    ],
    heatmap,
    equationsChange,
  }
}

export function createDemoTelemetry(
  sessions: TrainingSession[],
  classes: Classroom[],
): TelemetryEvent[] {
  const events: TelemetryEvent[] = []
  const completed = sessions.filter((session) => session.status === 'completed')

  for (const session of completed) {
    const classroom = classes.find((item) => item.id === session.classId)
    const rng = mulberry32(hashString(session.id))
    const base = {
      schoolId: session.schoolId,
      classId: session.classId,
      className: classroom?.name ?? 'Klasa',
      sessionId: session.id,
      sessionName: session.name,
      stationId: `ST-${String(1 + Math.floor(rng() * 12)).padStart(2, '0')}`,
      mode: session.mode,
      source: 'demo' as const,
    }
    const sessionStart = new Date(session.date).getTime()
    const push = (offsetMinutes: number, event: Omit<TelemetryEvent, keyof typeof base | 'id' | 'timestamp'>) => {
      events.push({
        ...base,
        ...event,
        id: `demo-${session.id}-${events.length}`,
        timestamp: new Date(sessionStart + offsetMinutes * 60000).toISOString(),
      })
    }

    push(0, { type: 'session_started' })
    push(1, { type: 'game_started' })
    const sampleCount = 14
    const correctSamples = Math.round(sampleCount * (session.correct / Math.max(1, session.attempts)))
    for (let index = 0; index < sampleCount; index += 1) {
      const isCorrect = index < correctSamples
      const offset = 2 + index * (session.durationMinutes / (sampleCount + 2))
      const a = 2 + Math.floor(rng() * 11)
      const b = 2 + Math.floor(rng() * 9)
      const c = 1 + Math.floor(rng() * 5)
      const reversed = rng() < session.reversedCount / Math.max(1, session.correct)
      let equation = `${a}×${b}=${a * b}`
      let category: TelemetryEvent['errorCategory']
      let correct = true
      if (!isCorrect) {
        const errorCategories = Object.entries(session.errors)
          .filter(([, count]) => count > 0)
          .map(([key]) => key as keyof ErrorBreakdown)
        const pick = errorCategories[Math.floor(rng() * errorCategories.length)] ?? 'incorrect_result'
        category = pick
        correct = false
        switch (pick) {
          case 'operation_order_error':
            equation = `${a}+${b}×${c}=${(a + b) * c}`
            break
          case 'division_remainder_error':
            equation = `${a * b + 1}÷${b}=${a}`
            break
          case 'invalid_zero_operation':
            equation = `${a}×0=${a}`
            break
          case 'invalid_equation_construction':
            equation = `${a}+×${b}=${a + b}`
            break
          default:
            equation = `${a}+${b}=${a + b + 1}`
        }
      } else if (reversed) {
        equation = `${a * b}=${a}×${b}`
      }
      push(offset, {
        type: 'move_submitted',
        equation,
        correct,
        errorCategory: category,
        moveDurationMs: Math.round((session.avgTimeSeconds + (rng() - 0.5) * 32) * 1000),
        operators: equation.match(/[+−×÷]/g) ?? [],
        undoneTiles: rng() > 0.75 ? Math.ceil(rng() * 3) : 0,
        usesOrderOfOperations: /[+−]/.test(equation) && /[×÷]/.test(equation),
        reversed: correct && reversed,
      })
      push(offset + 0.02, {
        type: correct ? 'equation_correct' : 'equation_incorrect',
        equation,
        correct,
        errorCategory: category,
        moveDurationMs: Math.round((session.avgTimeSeconds + (rng() - 0.5) * 32) * 1000),
        operators: equation.match(/[+−×÷]/g) ?? [],
        reversed: correct && reversed,
      })
      if (correct && reversed) {
        push(offset + 0.03, { type: 'reversed_equation_submitted', equation, correct: true, reversed: true })
      }
      if (!correct && category === 'operation_order_error') {
        push(offset + 0.03, { type: 'operation_order_error', equation, correct: false, errorCategory: category })
      }
    }
    if (session.round === 4) {
      push(session.durationMinutes - 4, { type: 'tiles_exchanged', undoneTiles: 0 })
      push(session.durationMinutes - 2, { type: 'move_passed' })
    }
    push(session.durationMinutes, { type: 'session_completed' })
  }

  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export function totalRecordedAttempts(sessions: TrainingSession[]) {
  return sessions.reduce((sum, session) => sum + session.attempts, 0)
}

export const errorCategoryLabels: Record<keyof ErrorBreakdown, string> = {
  operation_order_error: 'Nieprawidłowa kolejność działań',
  division_remainder_error: 'Dzielenie z resztą',
  invalid_zero_operation: 'Niedozwolone operacje na zerze',
  incorrect_result: 'Niepoprawny wynik równania',
  invalid_equation_construction: 'Nieprawidłowa konstrukcja równania',
  other_error: 'Pozostałe błędy',
}

export const errorCategoryColors: Record<keyof ErrorBreakdown, string> = {
  operation_order_error: '#F5B942',
  division_remainder_error: '#38BDF8',
  invalid_zero_operation: '#14B8A6',
  incorrect_result: '#1689AD',
  invalid_equation_construction: '#8B9BB4',
  other_error: '#CBD5E1',
}