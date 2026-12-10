import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  BoardCell,
  BoardTile,
  GameFeedback,
  GameMode,
  RackTile,
  ValidationResult,
} from '../types'
import {
  createDefaultRack,
  createEqualsTile,
  createRack,
  createSeedBoard,
  getCellById,
  rackTileToBoardTile,
  validateMove,
} from '../game/engine'
import { useData } from './DataContext'
import { telemetryService } from '../services/telemetry'
import { pluralPl, uid } from '../lib/utils'

interface MoveRecord {
  id: string
  equation: string
  correct: boolean
  points: number
  at: string
  errorCategory?: string
}

interface ModeConfig {
  opponentName: string | null
  opponentScore: number
  label: string
  description: string
}

export const MODE_CONFIG: Record<GameMode, ModeConfig> = {
  'Trening indywidualny': {
    opponentName: null,
    opponentScore: 0,
    label: 'Trening indywidualny',
    description: 'Bez presji czasu. Skup się na konstruowaniu poprawnych równań.',
  },
  'Gra z komputerem': {
    opponentName: 'Komputer · demo',
    opponentScore: 84,
    label: 'Gra z komputerem',
    description: 'Uproszczony przeciwnik demonstracyjny. Nie odzwierciedla pełnego AI gry.',
  },
  'Gra w parze': {
    opponentName: 'Uczeń B · demo',
    opponentScore: 92,
    label: 'Gra w parze',
    description: 'Widok stanowiska demonstracyjnego. Drugi gracz nie jest podłączony.',
  },
  'Sesja szkolna': {
    opponentName: 'Średnia klasy · demo',
    opponentScore: 118,
    label: 'Sesja szkolna',
    description: 'Rozgrywka w kontekście klasy i kodu sesji. Dane trafiają do telemetrii.',
  },
}

const RESERVED_EQUATION = '6×★=24'

interface GameContextValue {
  board: BoardCell[]
  rack: RackTile[]
  selectedTileId: string | null
  selectedEquals: boolean
  mode: GameMode
  setMode: (mode: GameMode) => void
  noTimeLimit: boolean
  toggleNoTimeLimit: () => void
  playerScore: number
  opponentScore: number
  opponentName: string | null
  modeDescription: string
  gameElapsed: number
  moveSecondsLeft: number
  timeLimitSeconds: number
  feedback: GameFeedback
  history: MoveRecord[]
  exchangesLeft: number
  moveNumber: number
  newCellIds: string[]
  sessionLabel: string
  stationLabel: string
  selectTile: (tileId: string) => void
  selectEquals: () => void
  placeOnCell: (cellId: string) => void
  removeTile: (cellId: string) => void
  undo: () => void
  submitMove: () => void
  exchangeTiles: () => void
  pass: () => void
  newGame: () => void
  clearFeedback: () => void
  resetSelection: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

const errorTitles: Record<string, string> = {
  operation_order_error: 'Błąd kolejności działań',
  division_remainder_error: 'Dzielenie z resztą',
  invalid_zero_operation: 'Niedozwolona operacja na zerze',
  incorrect_result: 'Niepoprawny wynik równania',
  invalid_equation_construction: 'Nieprawidłowa konstrukcja równania',
  other_error: 'Ruch wymaga poprawy',
}

function initialFeedback(noTimeLimit = true): GameFeedback {
  return {
    status: 'neutral',
    title: 'Plansza gotowa',
    message: noTimeLimit
      ? 'Wybierz kafelek ze stojaka i umieść go na planszy. Ruch sprawdzisz przyciskiem „Zatwierdź”.'
      : 'Masz 3 minuty na ruch. Wybierz kafelek i zbuduj równanie.',
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const { resolveGameContext, liveEvents } = useData()
  const [mode, setModeState] = useState<GameMode>('Sesja szkolna')
  const [noTimeLimit, setNoTimeLimit] = useState(true)
  const [board, setBoard] = useState<BoardCell[]>(() => createSeedBoard())
  const [rack, setRack] = useState<RackTile[]>(() => createDefaultRack())
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null)
  const [selectedEquals, setSelectedEquals] = useState(false)
  const [newCellIds, setNewCellIds] = useState<string[]>([])
  const [lastPlacedIds, setLastPlacedIds] = useState<string[]>([])
  const [feedback, setFeedback] = useState<GameFeedback>(() => initialFeedback())
  const [playerScore, setPlayerScore] = useState(0)
  const [opponentScore, setOpponentScore] = useState(MODE_CONFIG['Sesja szkolna'].opponentScore)
  const [gameElapsed, setGameElapsed] = useState(0)
  const [moveSecondsLeft, setMoveSecondsLeft] = useState(180)
  const [timeLimitSeconds] = useState(180)
  const [history, setHistory] = useState<MoveRecord[]>([])
  const [exchangesLeft, setExchangesLeft] = useState(3)
  const [moveNumber, setMoveNumber] = useState(0)
  const [moveStartedAt, setMoveStartedAt] = useState<number | null>(null)
  const [undoCount, setUndoCount] = useState(0)
  const opponentTimer = useRef<number | null>(null)
  const startedRef = useRef(false)
  const boardRef = useRef(board)
  const sessionContext = useMemo(() => resolveGameContext(), [resolveGameContext])

  useEffect(() => {
    boardRef.current = board
  }, [board])

  const telemetryBase = useCallback(() => {
    const context = resolveGameContext()
    return {
      schoolId: context.schoolId,
      classId: context.classId,
      className: context.className,
      sessionId: context.sessionId,
      sessionName: context.sessionName,
      stationId: context.stationId,
      mode,
    }
  }, [mode, resolveGameContext])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setGameElapsed((value) => value + 1)
      if (!noTimeLimit) {
        setMoveSecondsLeft((value) => Math.max(0, value - 1))
      }
    }, 1000)
    return () => window.clearInterval(interval)
  }, [noTimeLimit])

  useEffect(() => {
    return () => {
      if (opponentTimer.current) window.clearTimeout(opponentTimer.current)
    }
  }, [])

  const currentSession = sessionContext
  const sessionLiveMoves = useMemo(
    () =>
      liveEvents.filter(
        (event) =>
          event.sessionId === currentSession.sessionId &&
          event.type === 'move_submitted',
      ).length,
    [currentSession.sessionId, liveEvents],
  )

  const simulateOpponent = useCallback(
    (currentMode: GameMode) => {
      const config = MODE_CONFIG[currentMode]
      if (!config.opponentName) return
      if (opponentTimer.current) window.clearTimeout(opponentTimer.current)
      opponentTimer.current = window.setTimeout(() => {
        setOpponentScore((value) => value + 9 + Math.floor(Math.random() * 18))
      }, 1600)
    },
    [],
  )

  const resetSelection = useCallback(() => {
    setSelectedTileId(null)
    setSelectedEquals(false)
  }, [])

  const selectTile = useCallback(
    (tileId: string) => {
      const tile = rack.find((item) => item.id === tileId)
      if (!tile || tile.used) return
      setSelectedEquals(false)
      setSelectedTileId((current) => (current === tileId ? null : tileId))
    },
    [rack],
  )

  const selectEquals = useCallback(() => {
    setSelectedTileId(null)
    setSelectedEquals((current) => !current)
  }, [])

  const returnPendingTiles = useCallback(() => {
    setBoard((previous) =>
      previous.map((cell) => {
        if (cell.locked || !cell.tile) return cell
        return { ...cell, tile: null }
      }),
    )
    setRack((previous) => previous.map((tile) => ({ ...tile, used: false })))
    setNewCellIds([])
    setLastPlacedIds([])
    setSelectedTileId(null)
    setSelectedEquals(false)
    setMoveStartedAt(null)
    setUndoCount(0)
  }, [])

  const placeOnCell = useCallback(
    (cellId: string) => {
      const cell = getCellById(board, cellId)
      if (!cell || cell.tile) {
        setFeedback({
          status: 'info',
          title: 'Pole jest zajęte',
          message: 'Wybierz puste pole albo usuń kafelek, klikając go.',
        })
        return
      }
      let boardTile: BoardTile | null = null
      if (selectedEquals) {
        boardTile = createEqualsTile()
      } else if (selectedTileId) {
        const rackTile = rack.find((tile) => tile.id === selectedTileId)
        if (!rackTile || rackTile.used) {
          setFeedback({ status: 'info', title: 'Kafelek jest niedostępny', message: 'Wybierz inny kafelek ze stojaka.' })
          return
        }
        boardTile = rackTileToBoardTile(rackTile)
        boardTile.id = rackTile.id
        setRack((previous) =>
          previous.map((tile) => (tile.id === rackTile.id ? { ...tile, used: true } : tile)),
        )
      }
      if (!boardTile) {
        setFeedback({
          status: 'info',
          title: 'Wybierz kafelek',
          message: 'Najpierw wskaż cyfrę lub operator ze stojaka, a następnie pole na planszy.',
        })
        return
      }
      const placed = boardTile
      if (!startedRef.current) {
        startedRef.current = true
        telemetryService.record('game_started', telemetryBase())
      }
      setBoard((previous) =>
        previous.map((item) => (item.id === cellId ? { ...item, tile: placed } : item)),
      )
      setNewCellIds((previous) => (previous.includes(cellId) ? previous : [...previous, cellId]))
      setLastPlacedIds((previous) => [...previous, cellId])
      if (!moveStartedAt) setMoveStartedAt(Date.now())
      setFeedback({
        status: 'neutral',
        title: 'Ruch w przygotowaniu',
        message: `Na planszy ${newCellIds.includes(cellId) ? newCellIds.length : newCellIds.length + 1} ${newCellIds.includes(cellId) ? (newCellIds.length === 1 ? 'nowy kafelek' : 'nowych kafelków') : (newCellIds.length + 1 === 1 ? 'nowy kafelek' : 'nowych kafelków')}. Zatwierdź ruch, aby sprawdzić równanie.`,
      })
      resetSelection()
      telemetryService.record('tile_placed', {
        ...telemetryBase(),
        equation: undefined,
        operators: boardTile.kind === 'operator' ? [boardTile.value] : [],
      })
    },
    [
      board,
      moveStartedAt,
      newCellIds,
      rack,
      resetSelection,
      selectedEquals,
      selectedTileId,
      telemetryBase,
    ],
  )

  const removeTile = useCallback(
    (cellId: string) => {
      const cell = getCellById(board, cellId)
      if (!cell?.tile) return
      if (cell.locked) {
        setFeedback({
          status: 'info',
          title: 'Kafelek jest zatwierdzony',
          message: 'Kafelki z poprzednich ruchów pozostają na planszy. Możesz cofnąć tylko kafelki z bieżącej próby.',
        })
        return
      }
      const removedTile = cell.tile
      setBoard((previous) =>
        previous.map((item) => (item.id === cellId ? { ...item, tile: null } : item)),
      )
      setRack((previous) =>
        previous.map((tile) => (tile.id === removedTile.id ? { ...tile, used: false } : tile)),
      )
      setNewCellIds((previous) => previous.filter((id) => id !== cellId))
      setLastPlacedIds((previous) => previous.filter((id) => id !== cellId))
      setFeedback({
        status: 'neutral',
        title: 'Kafelek wrócił na stojak',
        message: 'Możesz ułożyć równanie od nowa lub wybrać inny kafelek.',
      })
      setUndoCount((value) => value + 1)
      telemetryService.record('tile_removed', {
        ...telemetryBase(),
        undoneTiles: 1,
      })
    },
    [board, telemetryBase],
  )

  const undo = useCallback(() => {
    const lastId = lastPlacedIds[lastPlacedIds.length - 1]
    if (!lastId) {
      setFeedback({
        status: 'info',
        title: 'Nie ma czego cofać',
        message: 'W bieżącej próbie nie ma jeszcze umieszczonych kafelków.',
      })
      return
    }
    removeTile(lastId)
  }, [lastPlacedIds, removeTile])

  const applyValidMove = useCallback(
    (result: ValidationResult, equation: string) => {
      const validSet = new Set(result.validCells)
      const jokerValue = result.jokerValue
      setBoard((previous) =>
        previous.map((cell) => {
          if (!validSet.has(cell.id)) return cell
          const nextTile = cell.tile?.joker
            ? { ...cell.tile, inferred: jokerValue }
            : cell.tile
          const shouldLock = Boolean(cell.tile)
          return {
            ...cell,
            tile: nextTile,
            locked: shouldLock ? true : cell.locked,
          }
        }),
      )
      setPlayerScore((value) => value + result.points)
      setHistory((previous) => [
        {
          id: uid('move'),
          equation,
          correct: true,
          points: result.points,
          at: new Date().toISOString(),
        },
        ...previous,
      ])
      setFeedback({
        status: 'correct',
        title: result.reversed ? 'Równanie odwrócone — poprawnie!' : 'Równanie poprawne!',
        message: result.message,
        equations: result.equations.map((item) =>
          item.replace(/\?/g, jokerValue ?? '?').split('').join(' '),
        ),
        points: result.points,
        jokerValue,
        validCells: result.validCells,
      })
      setNewCellIds([])
      setLastPlacedIds([])
      setSelectedTileId(null)
      setSelectedEquals(false)
      setMoveStartedAt(null)
      setMoveSecondsLeft(timeLimitSeconds)
      setUndoCount(0)
      setMoveNumber((value) => value + 1)
      setRack((previous) => {
        const fresh = createRack()
        let freshIndex = 0
        return previous.map((tile) => {
          if (!tile.used) return tile
          const replacement = fresh[freshIndex % fresh.length]
          freshIndex += 1
          return { ...replacement, used: false }
        })
      })
      simulateOpponent(mode)
    },
    [mode, simulateOpponent, timeLimitSeconds],
  )

  const submitMove = useCallback(() => {
    if (!newCellIds.length) {
      setFeedback({
        status: 'info',
        title: 'Plansza czeka na ruch',
        message: 'Umieść co najmniej jeden kafelek, zanim zatwierdzisz równanie.',
      })
      return
    }
    const result = validateMove(board, newCellIds)
    const durationMs = moveStartedAt ? Date.now() - moveStartedAt : 0
    const equation =
      result.equations[0]?.replace(/\?/g, result.jokerValue ?? '?') ??
      newCellIds
        .map((id) => getCellById(board, id)?.tile?.value ?? '')
        .join('')
    const operators = equation.match(/[+−×÷]/g) ?? []
    const base = {
      ...telemetryBase(),
      equation,
      correct: result.ok,
      errorCategory: result.errorCategory,
      moveDurationMs: durationMs,
      operators,
      undoneTiles: undoCount,
      usesOrderOfOperations: result.usesOrderOfOperations,
      reversed: result.reversed,
      points: result.points,
    }
    telemetryService.record('move_submitted', base)
    telemetryService.record('equation_validated', base)
    telemetryService.record(result.ok ? 'equation_correct' : 'equation_incorrect', base)

    if (!result.ok && result.errorCategory) {
      const errorEvent =
        result.errorCategory === 'operation_order_error'
          ? 'operation_order_error'
          : result.errorCategory === 'division_remainder_error'
            ? 'division_remainder_error'
            : result.errorCategory === 'invalid_zero_operation'
              ? 'invalid_zero_operation'
              : null
      if (errorEvent) telemetryService.record(errorEvent, base)
    }
    if (result.ok && result.reversed) {
      telemetryService.record('reversed_equation_submitted', base)
    }

    if (result.ok) {
      applyValidMove(result, equation)
    } else {
      setFeedback({
        status: 'incorrect',
        title: errorTitles[result.errorCategory ?? 'other_error'] ?? 'Ruch wymaga poprawy',
        message: result.message,
        equations: result.equations.map((item) =>
          item.replace(/\?/g, result.jokerValue ?? '?').split('').join(' '),
        ),
        errorCells: result.errorCells,
      })
      setHistory((previous) => [
        {
          id: uid('move'),
          equation,
          correct: false,
          points: 0,
          at: new Date().toISOString(),
          errorCategory: result.errorCategory,
        },
        ...previous,
      ])
      setMoveStartedAt(null)
      setUndoCount(0)
      setMoveNumber((value) => value + 1)
      setMoveSecondsLeft(timeLimitSeconds)
    }
  }, [
    applyValidMove,
    board,
    moveStartedAt,
    newCellIds,
    telemetryBase,
    timeLimitSeconds,
    undoCount,
  ])

  const handlePass = useCallback(
    (reason?: string) => {
      const hadTiles = newCellIds.length > 0
      returnPendingTiles()
      setFeedback({
        status: 'info',
        title: reason ?? 'Ruch oddany',
        message: hadTiles
          ? 'Kafelki z bieżącej próby wróciły na stojak. Możesz rozpocząć nowy ruch.'
          : 'Kolejka przechodzi do następnego ruchu. W demonstratorze przeciwnik nie wykonuje pełnej tury.',
      })
      telemetryService.record('move_passed', {
        ...telemetryBase(),
        undoneTiles: newCellIds.length,
      })
      setMoveSecondsLeft(timeLimitSeconds)
      simulateOpponent(mode)
    },
    [mode, newCellIds.length, returnPendingTiles, simulateOpponent, telemetryBase, timeLimitSeconds],
  )

  useEffect(() => {
    if (noTimeLimit || moveSecondsLeft > 0) return
    handlePass('Czas na ruch minął')
  }, [handlePass, moveSecondsLeft, noTimeLimit])

  const exchangeTiles = useCallback(() => {
    if (exchangesLeft <= 0) {
      setFeedback({
        status: 'info',
        title: 'Brak wymian',
        message: 'W tej rozgrywce wykorzystano już 3 wymiany kafelków. Zacznij nową grę, aby zresetować limit.',
      })
      return
    }
    const unusedCount = rack.filter((tile) => !tile.used).length
    if (unusedCount === 0) {
      setFeedback({
        status: 'info',
        title: 'Wszystkie kafelki są w użyciu',
        message: 'Cofnij kafelek z planszy, aby móc go wymienić.',
      })
      return
    }
    if (newCellIds.length) {
      returnPendingTiles()
    }
    const fresh = createRack()
    let freshIndex = 0
    setRack((previous) =>
      previous.map((tile) => {
        if (tile.used) return tile
        const replacement = fresh[freshIndex % fresh.length]
        freshIndex += 1
        return { ...replacement, used: false }
      }),
    )
    setExchangesLeft((value) => value - 1)
    setFeedback({
      status: 'info',
      title: 'Kafelki wymienione',
      message: `Wymieniono ${unusedCount} kafelków. Pozostałe wymiany: ${exchangesLeft - 1}.`,
    })
    telemetryService.record('tiles_exchanged', {
      ...telemetryBase(),
      undoneTiles: newCellIds.length,
    })
    setMoveSecondsLeft(timeLimitSeconds)
  }, [
    exchangesLeft,
    newCellIds.length,
    rack,
    returnPendingTiles,
    telemetryBase,
    timeLimitSeconds,
  ])

  const pass = useCallback(() => handlePass('Ruch oddany'), [handlePass])

  const resetGame = useCallback(
    (nextMode: GameMode) => {
      setBoard(createSeedBoard())
      setRack(createRack())
      setSelectedTileId(null)
      setSelectedEquals(false)
      setNewCellIds([])
      setLastPlacedIds([])
      setFeedback(initialFeedback(noTimeLimit))
      setPlayerScore(0)
      setOpponentScore(MODE_CONFIG[nextMode].opponentScore)
      setGameElapsed(0)
      setMoveSecondsLeft(timeLimitSeconds)
      setMoveStartedAt(null)
      setHistory([])
      setExchangesLeft(3)
      setMoveNumber(0)
      setUndoCount(0)
      startedRef.current = true
      telemetryService.record('game_started', {
        ...telemetryBase(),
        mode: nextMode,
      })
    },
    [noTimeLimit, telemetryBase, timeLimitSeconds],
  )

  const newGame = useCallback(() => {
    if (history.length) {
      telemetryService.record('game_completed', {
        ...telemetryBase(),
        points: playerScore,
      })
    }
    resetGame(mode)
  }, [history.length, mode, playerScore, resetGame, telemetryBase])

  const setMode = useCallback(
    (nextMode: GameMode) => {
      setModeState(nextMode)
      setOpponentScore(MODE_CONFIG[nextMode].opponentScore)
      resetGame(nextMode)
    },
    [resetGame],
  )

  const toggleNoTimeLimit = useCallback(() => {
    setNoTimeLimit((current) => {
      const next = !current
      setMoveSecondsLeft(timeLimitSeconds)
      setFeedback(initialFeedback(next))
      return next
    })
  }, [timeLimitSeconds])

  const clearFeedback = useCallback(() => {
    setFeedback(initialFeedback(noTimeLimit))
  }, [noTimeLimit])

  const value = useMemo<GameContextValue>(
    () => ({
      board,
      rack,
      selectedTileId,
      selectedEquals,
      mode,
      setMode,
      noTimeLimit,
      toggleNoTimeLimit,
      playerScore,
      opponentScore,
      opponentName: MODE_CONFIG[mode].opponentName,
      modeDescription: MODE_CONFIG[mode].description,
      gameElapsed,
      moveSecondsLeft,
      timeLimitSeconds,
      feedback,
      history,
      exchangesLeft,
      moveNumber,
      newCellIds,
      sessionLabel: `${currentSession.sessionName} · ${currentSession.className}`,
      stationLabel: `${currentSession.stationId} · ${sessionLiveMoves} ${pluralPl(sessionLiveMoves, 'zatwierdzony ruch', 'zatwierdzone ruchy', 'zatwierdzonych ruchów')} w tej sesji`,
      selectTile,
      selectEquals,
      placeOnCell,
      removeTile,
      undo,
      submitMove,
      exchangeTiles,
      pass,
      newGame,
      clearFeedback,
      resetSelection,
    }),
    [
      board,
      rack,
      selectedTileId,
      selectedEquals,
      mode,
      setMode,
      noTimeLimit,
      toggleNoTimeLimit,
      playerScore,
      opponentScore,
      gameElapsed,
      moveSecondsLeft,
      timeLimitSeconds,
      feedback,
      history,
      exchangesLeft,
      moveNumber,
      newCellIds,
      currentSession,
      sessionLiveMoves,
      selectTile,
      selectEquals,
      placeOnCell,
      removeTile,
      undo,
      submitMove,
      exchangeTiles,
      pass,
      newGame,
      clearFeedback,
      resetSelection,
    ],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) throw new Error('useGame must be used within GameProvider')
  return context
}

export { RESERVED_EQUATION }
export type { MoveRecord }