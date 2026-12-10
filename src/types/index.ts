export type SchoolType = 'primary' | 'secondary'

export interface School {
  id: string
  name: string
  shortName: string
  city: string
  type: SchoolType
  coordinator: string
  status: 'active' | 'completed'
  completedAt?: string
}

export interface Teacher {
  id: string
  name: string
  email: string
  schoolId: string
  role: 'teacher' | 'coordinator'
  demo: boolean
}

export type EducationLevel = '4' | '5' | '6' | '7' | '8' | 'LO-1' | 'LO-2' | 'LO-3' | 'LO-4'

export interface Classroom {
  id: string
  schoolId: string
  name: string
  level: EducationLevel
  size: number
  code: string
  createdAt: string
  archived: boolean
  note?: string
}

export type SessionType =
  | 'Lekcja pokazowa'
  | 'Rozgrzewka matematyczna'
  | 'Trening indywidualny'
  | 'Trening w parach'
  | 'Mini-turniej'
  | 'Sesja pomiarowa'
  | 'Sesja finałowa'

export type SessionStatus = 'planned' | 'active' | 'completed'

export type GameMode = 'Trening indywidualny' | 'Gra z komputerem' | 'Gra w parze' | 'Sesja szkolna'

export type LearningGoal =
  | 'Tabliczka mnożenia'
  | 'Dzielenie bez reszty'
  | 'Kolejność działań'
  | 'Równania odwrócone'
  | 'Liczenie w pamięci'
  | 'Strategia i optymalizacja ruchów'

export type ErrorCategory =
  | 'operation_order_error'
  | 'division_remainder_error'
  | 'invalid_zero_operation'
  | 'incorrect_result'
  | 'invalid_equation_construction'
  | 'other_error'

export interface ErrorBreakdown {
  operation_order_error: number
  division_remainder_error: number
  invalid_zero_operation: number
  incorrect_result: number
  invalid_equation_construction: number
  other_error: number
}

export interface TrainingSession {
  id: string
  schoolId: string
  classId: string
  name: string
  date: string
  type: SessionType
  status: SessionStatus
  mode: GameMode
  durationMinutes: number
  timeLimitSeconds: number | null
  goal: LearningGoal
  joinCode: string
  stations: number
  attempts: number
  correct: number
  orderAttempts: number
  orderCorrect: number
  avgTimeSeconds: number
  reversedCount: number
  errors: ErrorBreakdown
  round: 1 | 2 | 3 | 4 | 5
  startedAt?: string
  endedAt?: string
  demo: boolean
  note?: string
}

export type TelemetryEventType =
  | 'session_started'
  | 'session_completed'
  | 'game_started'
  | 'game_completed'
  | 'tile_placed'
  | 'tile_removed'
  | 'move_submitted'
  | 'equation_validated'
  | 'equation_correct'
  | 'equation_incorrect'
  | 'operation_order_error'
  | 'division_remainder_error'
  | 'invalid_zero_operation'
  | 'reversed_equation_submitted'
  | 'move_passed'
  | 'tiles_exchanged'

export type TelemetrySource = 'demo' | 'live'

export interface TelemetryEvent {
  id: string
  timestamp: string
  schoolId: string
  classId: string
  className: string
  sessionId: string
  sessionName: string
  stationId: string
  type: TelemetryEventType
  equation?: string
  correct?: boolean
  errorCategory?: ErrorCategory
  moveDurationMs?: number
  operators?: string[]
  mode?: GameMode
  undoneTiles?: number
  usesOrderOfOperations?: boolean
  reversed?: boolean
  source: TelemetrySource
  points?: number
}

export interface GameSession {
  id: string
  sessionId: string
  classId: string
  schoolId: string
  stationId: string
  mode: GameMode
  startedAt: string
  endedAt?: string
  completed: boolean
  score: number
  moves: number
  correctMoves: number
  averageMoveMs: number | null
  reversedMoves: number
}

export interface EquationAttempt {
  id: string
  sessionId: string
  classId: string
  stationId: string
  equation: string
  correct: boolean
  errorCategory?: ErrorCategory
  durationMs: number
  reversed: boolean
  points: number
  timestamp: string
}

export interface ClassReport {
  id: string
  classId: string
  periodStart: string
  periodEnd: string
  generatedAt: string
  sessions: number
  correct: number
  orderCorrectness: number | null
  avgTimeSeconds: number | null
  reversedShare: number | null
  comment: string
}

export type BoardPremium = 5 | 10 | 20

export interface BoardCell {
  id: string
  row: number
  col: number
  premium?: BoardPremium
  tile: BoardTile | null
  locked?: boolean
}

export type TileKind = 'digit' | 'operator' | 'equals' | 'joker'

export interface BoardTile {
  id: string
  kind: TileKind
  value: string
  joker?: boolean
  inferred?: string
}

export interface RackTile extends BoardTile {
  used: boolean
}

export type GameFeedbackStatus = 'neutral' | 'correct' | 'incorrect' | 'info'

export interface GameFeedback {
  status: GameFeedbackStatus
  title: string
  message: string
  equations?: string[]
  points?: number
  jokerValue?: string
  errorCells?: string[]
  validCells?: string[]
}

export interface ValidationResult {
  ok: boolean
  equations: string[]
  errorCategory?: ErrorCategory
  message: string
  jokerValue?: string
  errorCells: string[]
  validCells: string[]
  reversed: boolean
  usesOrderOfOperations: boolean
  points: number
}

export interface JoinContext {
  schoolId: string
  classId: string
  className: string
  classCode: string
  sessionId: string
  sessionName: string
  stationId: string
  joinedAt: string
}

export type DataSource = 'demo' | 'live'

export interface DashboardFilters {
  schoolId: string
  classId: string
  sessionId: string
  period: 'all' | '7d' | '14d'
  phase: 'all' | 'start' | 'final'
}