import type { DemoMetrics } from './demo'
import type { ErrorBreakdown, TelemetryEvent } from '../types'

export function computeLiveMetrics(events: TelemetryEvent[]): DemoMetrics {
  const moves = events
    .filter((event) => event.type === 'move_submitted')
    .slice()
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  const correctMoves = moves.filter((move) => move.correct)
  const orderMoves = moves.filter((move) => move.usesOrderOfOperations)
  const orderCorrect = orderMoves.filter((move) => move.correct)
  const reversedMoves = correctMoves.filter((move) => move.reversed)
  const timeMoves = correctMoves.filter((move) => typeof move.moveDurationMs === 'number')
  const uniqueCorrectEquations = new Set(correctMoves.map((move) => move.equation).filter(Boolean))
  const sessionIds = new Set(events.map((event) => event.sessionId))
  const completedSessionIds = new Set(
    events.filter((event) => event.type === 'session_completed').map((event) => event.sessionId),
  )

  const errors: ErrorBreakdown = {
    operation_order_error: 0,
    division_remainder_error: 0,
    invalid_zero_operation: 0,
    incorrect_result: 0,
    invalid_equation_construction: 0,
    other_error: 0,
  }
  for (const event of events) {
    if (event.type !== 'equation_incorrect') continue
    if (event.errorCategory && event.errorCategory in errors) {
      errors[event.errorCategory] += 1
    } else {
      errors.other_error += 1
    }
  }
  const errorTotal = Object.values(errors).reduce((sum, value) => sum + value, 0)

  const accuracy = moves.length ? (correctMoves.length / moves.length) * 100 : null
  const orderRate = orderMoves.length ? (orderCorrect.length / orderMoves.length) * 100 : null
  const avgTime = timeMoves.length
    ? timeMoves.reduce((sum, move) => sum + (move.moveDurationMs ?? 0), 0) / timeMoves.length / 1000
    : null
  const reversedShare = correctMoves.length ? (reversedMoves.length / correctMoves.length) * 100 : null

  const midpoint = Math.floor(moves.length / 2)
  const firstHalf = moves.slice(0, midpoint)
  const secondHalf = moves.slice(midpoint)
  const firstCorrect = firstHalf.filter((move) => move.correct)
  const secondCorrect = secondHalf.filter((move) => move.correct)
  const firstAccuracy = firstHalf.length ? (firstCorrect.length / firstHalf.length) * 100 : null
  const secondAccuracy = secondHalf.length ? (secondCorrect.length / secondHalf.length) * 100 : null
  const firstOrder = firstHalf.filter((move) => move.usesOrderOfOperations)
  const secondOrder = secondHalf.filter((move) => move.usesOrderOfOperations)
  const firstOrderRate = firstOrder.length
    ? (firstOrder.filter((move) => move.correct).length / firstOrder.length) * 100
    : null
  const secondOrderRate = secondOrder.length
    ? (secondOrder.filter((move) => move.correct).length / secondOrder.length) * 100
    : null
  const firstReversed = firstCorrect.length
    ? (firstCorrect.filter((move) => move.reversed).length / firstCorrect.length) * 100
    : null
  const secondReversed = secondCorrect.length
    ? (secondCorrect.filter((move) => move.reversed).length / secondCorrect.length) * 100
    : null

  const seriesMoves = moves.slice(-10)
  const roundSeries = seriesMoves.map((move, index) => ({
    round: index + 1,
    label: `Ruch ${index + 1}`,
    order: move.usesOrderOfOperations ? (move.correct ? 100 : 0) : null,
    avgTime: move.moveDurationMs ? move.moveDurationMs / 1000 : null,
    reversed: move.correct && move.reversed ? 100 : 0,
    accuracy: move.correct ? 100 : 0,
    correct: move.correct ? 1 : 0,
  }))

  const classMap = new Map<string, { classId: string; name: string; schoolId: string; correct: number; attempts: number; sessions: Set<string> }>()
  for (const move of moves) {
    const key = move.classId
    if (!classMap.has(key)) {
      classMap.set(key, {
        classId: key,
        name: move.className,
        schoolId: move.schoolId,
        correct: 0,
        attempts: 0,
        sessions: new Set(),
      })
    }
    const entry = classMap.get(key)!
    entry.attempts += 1
    entry.sessions.add(move.sessionId)
    if (move.correct) entry.correct += 1
  }

  return {
    correct: uniqueCorrectEquations.size || correctMoves.length,
    attempts: moves.length,
    accuracy,
    orderCorrectness: orderRate,
    baselineOrder: firstOrderRate,
    orderChange: firstOrderRate !== null && secondOrderRate !== null ? secondOrderRate - firstOrderRate : null,
    avgTime,
    baselineTime: null,
    timeChange: null,
    reversedShare,
    baselineReversed: firstReversed,
    reversedChange:
      firstReversed !== null && secondReversed !== null ? secondReversed - firstReversed : null,
    completedSessions: completedSessionIds.size,
    totalSessions: sessionIds.size,
    activeSessions: sessionIds.size - completedSessionIds.size,
    plannedSessions: 0,
    pilotCompletion: null,
    classesCompleted: 0,
    classesTotal: classMap.size,
    errors,
    errorTotal,
    roundSeries,
    classActivity: [...classMap.values()]
      .map((entry) => ({
        classId: entry.classId,
        name: entry.name,
        schoolId: entry.schoolId,
        correct: entry.correct,
        accuracy: entry.attempts ? (entry.correct / entry.attempts) * 100 : null,
        sessions: entry.sessions.size,
      }))
      .sort((a, b) => b.correct - a.correct),
    startFinal: [
      {
        label: 'Kolejność działań',
        start: firstOrderRate,
        final: secondOrderRate,
        unit: '%',
      },
      {
        label: 'Równania odwrócone',
        start: firstReversed,
        final: secondReversed,
        unit: '%',
      },
      {
        label: 'Ogólna poprawność',
        start: firstAccuracy,
        final: secondAccuracy,
        unit: '%',
      },
    ],
    heatmap: [],
    equationsChange:
      firstCorrect.length && secondCorrect.length
        ? ((secondCorrect.length - firstCorrect.length) / firstCorrect.length) * 100
        : null,
  }
}