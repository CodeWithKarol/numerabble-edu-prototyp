import type { TelemetryEvent, TelemetryEventType } from '../types'
import { uid } from '../lib/utils'

const LIVE_EVENTS_KEY = 'numerabble.edu.live-events.v1'
const MAX_LIVE_EVENTS = 1500
const TELEMETRY_CHANGE_EVENT = 'numerabble:telemetry-change'

type TelemetryInput = Omit<TelemetryEvent, 'id' | 'timestamp' | 'source'>

function read(): TelemetryEvent[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LIVE_EVENTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as TelemetryEvent[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(events: TelemetryEvent[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(LIVE_EVENTS_KEY, JSON.stringify(events.slice(0, MAX_LIVE_EVENTS)))
  window.dispatchEvent(new CustomEvent(TELEMETRY_CHANGE_EVENT))
}

/**
 * Modular telemetry layer. Demo events are generated separately and never
 * written here. A future xAPI / LRS adapter can consume `record` without
 * changing the game or dashboard components.
 */
export const telemetryService = {
  record(type: TelemetryEventType, input: Partial<TelemetryInput>): TelemetryEvent {
    const event: TelemetryEvent = {
      id: uid('evt'),
      timestamp: new Date().toISOString(),
      schoolId: input.schoolId ?? 'SP-01',
      classId: input.classId ?? 'demo-class',
      className: input.className ?? 'Klasa demo',
      sessionId: input.sessionId ?? 'demo-session',
      sessionName: input.sessionName ?? 'Sesja demonstracyjna',
      stationId: input.stationId ?? 'ST-07',
      type,
      equation: input.equation,
      correct: input.correct,
      errorCategory: input.errorCategory,
      moveDurationMs: input.moveDurationMs,
      operators: input.operators,
      mode: input.mode,
      undoneTiles: input.undoneTiles,
      usesOrderOfOperations: input.usesOrderOfOperations,
      reversed: input.reversed,
      points: input.points,
      source: 'live',
    }
    const current = read()
    write([event, ...current])
    return event
  },

  getAll(): TelemetryEvent[] {
    return read()
  },

  clear(): void {
    write([])
  },

  subscribe(listener: (events: TelemetryEvent[]) => void) {
    if (typeof window === 'undefined') return () => undefined
    const onChange = () => listener(read())
    const onStorage = (event: StorageEvent) => {
      if (event.key === LIVE_EVENTS_KEY) listener(read())
    }
    window.addEventListener(TELEMETRY_CHANGE_EVENT, onChange)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(TELEMETRY_CHANGE_EVENT, onChange)
      window.removeEventListener('storage', onStorage)
    }
  },
}

export const telemetryConfig = {
  maxEvents: MAX_LIVE_EVENTS,
  storageKey: LIVE_EVENTS_KEY,
  xapiEnabled: false,
  note: 'Warstwa demonstracyjna zapisuje zdarzenia lokalnie. Integracja xAPI/LRS nie jest jeszcze wdrożona.',
}