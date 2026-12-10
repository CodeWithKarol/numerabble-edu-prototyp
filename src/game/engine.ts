import type {
  BoardCell,
  BoardPremium,
  BoardTile,
  ErrorCategory,
  RackTile,
  ValidationResult,
} from '../types'

export const BOARD_SIZE = 15
export const COLUMNS = 'ABCDEFGHIJKLMNO'.split('')
export const CENTER_ID = 'H8'

const PREMIUM_CELLS: Record<string, BoardPremium> = {
  B2: 20,
  N2: 20,
  B14: 20,
  N14: 20,
  D4: 10,
  L4: 10,
  D12: 10,
  L12: 10,
  F6: 5,
  J6: 5,
  F10: 5,
  J10: 5,
}

let tileCounter = 0
export function nextTileId(prefix = 'tile') {
  tileCounter += 1
  return `${prefix}-${tileCounter}`
}

function makeBoardTile(value: string, kind: BoardTile['kind'], extra?: Partial<BoardTile>): BoardTile {
  return { id: nextTileId('seed'), value, kind, ...extra }
}

export function cellId(row: number, col: number) {
  return `${COLUMNS[col]}${row + 1}`
}

export function createEmptyBoard(): BoardCell[] {
  return Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
    const row = Math.floor(index / BOARD_SIZE)
    const col = index % BOARD_SIZE
    const id = cellId(row, col)
    return {
      id,
      row,
      col,
      premium: PREMIUM_CELLS[id],
      tile: null,
    }
  })
}

export function createSeedBoard(): BoardCell[] {
  const board = createEmptyBoard()
  const place = (row: number, col: number, value: string, kind: BoardTile['kind'], extra?: Partial<BoardTile>) => {
    const index = row * BOARD_SIZE + col
    board[index] = {
      ...board[index],
      tile: makeBoardTile(value, kind, extra),
      locked: true,
    }
  }
  // A short, valid opening equation. The Great Joker is interpreted by the
  // demonstrator as the digit that makes the crossing equation valid.
  place(7, 5, '6', 'digit')
  place(7, 6, '×', 'operator')
  place(7, 7, '★', 'joker', { joker: true, inferred: '4' })
  place(7, 8, '=', 'equals')
  place(7, 9, '2', 'digit')
  place(7, 10, '4', 'digit')
  return board
}

export function getCell(board: BoardCell[], row: number, col: number) {
  if (row < 0 || col < 0 || row >= BOARD_SIZE || col >= BOARD_SIZE) return undefined
  return board[row * BOARD_SIZE + col]
}

export function getCellById(board: BoardCell[], id: string) {
  return board.find((cell) => cell.id === id)
}

const DIGIT_POOL = '1234567891234567890123456789'
const OPERATOR_POOL = ['+', '−', '×', '÷']

export function createRack(seed?: number): RackTile[] {
  const random = seed !== undefined ? seededRandom(seed) : Math.random
  const digits = Array.from({ length: 7 }, () => DIGIT_POOL[Math.floor(random() * DIGIT_POOL.length)])
  const operators = [...OPERATOR_POOL].sort(() => random() - 0.5).slice(0, 2)
  return [...digits, ...operators].map((value) => ({
    id: nextTileId('rack'),
    value,
    kind: /^\d$/.test(value) ? 'digit' : 'operator',
    used: false,
  }))
}

function seededRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

export const DEFAULT_RACK_VALUES = ['2', '3', '6', '5', '8', '1', '9', '+', '×']

export function createDefaultRack(): RackTile[] {
  return DEFAULT_RACK_VALUES.map((value) => ({
    id: nextTileId('rack'),
    value,
    kind: /^\d$/.test(value) ? 'digit' : 'operator',
    used: false,
  }))
}

export function rackTileToBoardTile(tile: RackTile): BoardTile {
  return { id: nextTileId('placed'), value: tile.value, kind: tile.kind }
}

export function createEqualsTile(): BoardTile {
  return { id: nextTileId('equals'), value: '=', kind: 'equals' }
}

function segment(board: BoardCell[], start: BoardCell, dr: number, dc: number) {
  let row = start.row
  let col = start.col
  while (getCell(board, row - dr, col - dc)?.tile) {
    row -= dr
    col -= dc
  }
  const cells: BoardCell[] = []
  let current = getCell(board, row, col)
  while (current?.tile) {
    cells.push(current)
    row += dr
    col += dc
    current = getCell(board, row, col)
  }
  return cells
}

interface SegmentResult {
  ok: boolean
  equation: string
  cells: string[]
  errorCategory?: ErrorCategory
  message?: string
  reversed: boolean
  usesOrder: boolean
}

interface SideResult {
  ok: boolean
  value?: bigint
  operators: string[]
  naive?: bigint
  errorCategory?: ErrorCategory
  message?: string
}

function evaluateSide(side: string): SideResult {
  const operators = side.match(/[+−×÷]/g) ?? []
  if (!side.length) {
    return { ok: false, operators, errorCategory: 'invalid_equation_construction', message: 'Obie strony znaku „=” muszą zawierać liczby.' }
  }
  if (!/^\d+(?:[+−×÷]\d+)*$/.test(side)) {
    return {
      ok: false,
      operators,
      errorCategory: 'invalid_equation_construction',
      message: 'Równanie ma nieprawidłową składnię. Liczby muszą być połączone dozwolonymi operatorami.',
    }
  }
  const numberMatches = side.match(/\d+/g) ?? []
  if (numberMatches.some((number) => /^0\d/.test(number))) {
    return {
      ok: false,
      operators,
      errorCategory: 'invalid_equation_construction',
      message: 'Liczba nie może zaczynać się od zera.',
    }
  }
  const tokens = side.match(/\d+|[+−×÷]/g) ?? []
  const terms: bigint[] = [BigInt(tokens[0] ?? '0')]
  const additive: string[] = []
  try {
    for (let index = 1; index < tokens.length; index += 2) {
      const operator = tokens[index]
      const right = BigInt(tokens[index + 1] ?? '0')
      const left = terms[terms.length - 1]
      if (operator === '×') {
        if (right === 0n || left === 0n) {
          return {
            ok: false,
            operators,
            errorCategory: 'invalid_zero_operation',
            message: 'Mnożenie przez zero jest niedozwolone w NUMERABBLE.',
          }
        }
        terms[terms.length - 1] = left * right
      } else if (operator === '÷') {
        if (right === 0n) {
          return {
            ok: false,
            operators,
            errorCategory: 'invalid_zero_operation',
            message: 'Nie można dzielić przez zero.',
          }
        }
        if (left % right !== 0n) {
          return {
            ok: false,
            operators,
            errorCategory: 'division_remainder_error',
            message: 'Każde dzielenie musi być bez reszty.',
          }
        }
        terms[terms.length - 1] = left / right
      } else {
        additive.push(operator)
        terms.push(right)
      }
    }
    let result = terms[0]
    for (let index = 0; index < additive.length; index += 1) {
      result = additive[index] === '+' ? result + terms[index + 1] : result - terms[index + 1]
    }
    // Naive left-to-right evaluation is used only to give a useful diagnosis.
    let naive = BigInt(tokens[0] ?? '0')
    let naiveOk = true
    for (let index = 1; index < tokens.length; index += 2) {
      const operator = tokens[index]
      const right = BigInt(tokens[index + 1] ?? '0')
      if (operator === '+') naive += right
      else if (operator === '−') naive -= right
      else if (operator === '×') naive *= right
      else if (operator === '÷') {
        if (right === 0n || naive % right !== 0n) {
          naiveOk = false
          break
        }
        naive /= right
      }
    }
    return { ok: true, value: result, operators, naive: naiveOk ? naive : undefined }
  } catch {
    return {
      ok: false,
      operators,
      errorCategory: 'invalid_equation_construction',
      message: 'Nie udało się obliczyć równania.',
    }
  }
}

function validateSegment(cells: BoardCell[], jokerValue: string): SegmentResult {
  const raw = cells
    .map((cell) => {
      if (cell.tile?.joker) return jokerValue
      return cell.tile?.value ?? ''
    })
    .join('')
  const cellIds = cells.map((cell) => cell.id)
  const fail = (category: ErrorCategory, message: string): SegmentResult => ({
    ok: false,
    equation: raw,
    cells: cellIds,
    errorCategory: category,
    message,
    reversed: false,
    usesOrder: false,
  })
  const equalsCount = (raw.match(/=/g) ?? []).length
  if (equalsCount !== 1) {
    return fail('invalid_equation_construction', 'Każde równanie musi zawierać dokładnie jeden znak „=”.')
  }
  const [left, right] = raw.split('=')
  if (!left || !right) {
    return fail('invalid_equation_construction', 'Po obu stronach znaku „=” muszą znajdować się liczby.')
  }
  const leftResult = evaluateSide(left)
  const rightResult = evaluateSide(right)
  const reversed = !/[+−×÷]/.test(left) && /[+−×÷]/.test(right)
  const operators = [...leftResult.operators, ...rightResult.operators]
  const usesOrder =
    [...left, ...right].some((char) => ['+', '−'].includes(char)) &&
    [...left, ...right].some((char) => ['×', '÷'].includes(char))
  if (!leftResult.ok) {
    const result: SegmentResult = {
      ok: false,
      equation: raw,
      cells: cellIds,
      errorCategory: leftResult.errorCategory,
      message: leftResult.message,
      reversed,
      usesOrder,
    }
    return result
  }
  if (!rightResult.ok) {
    return {
      ok: false,
      equation: raw,
      cells: cellIds,
      errorCategory: rightResult.errorCategory,
      message: rightResult.message,
      reversed,
      usesOrder,
    }
  }
  if (operators.length === 0) {
    return fail('invalid_equation_construction', 'Równanie musi zawierać co najmniej jedno działanie.')
  }
  if (leftResult.value !== rightResult.value) {
    if (
      leftResult.naive !== undefined &&
      rightResult.naive !== undefined &&
      leftResult.naive === rightResult.naive
    ) {
      return {
        ok: false,
        equation: raw,
        cells: cellIds,
        errorCategory: 'operation_order_error',
        message: `Wynik uwzględniający kolejność działań to ${leftResult.value}, a nie ${leftResult.naive}.`,
        reversed,
        usesOrder,
      }
    }
    return {
      ok: false,
      equation: raw,
      cells: cellIds,
      errorCategory: 'incorrect_result',
      message: `Lewa strona równa się ${leftResult.value}, a prawa ${rightResult.value}.`,
      reversed,
      usesOrder,
    }
  }
  return {
    ok: true,
    equation: raw,
    cells: cellIds,
    reversed,
    usesOrder,
  }
}

function newSegments(board: BoardCell[], newCellIds: string[]) {
  const seen = new Set<string>()
  const segments: BoardCell[][] = []
  for (const id of newCellIds) {
    const cell = getCellById(board, id)
    if (!cell) continue
    for (const [dr, dc] of [
      [0, 1],
      [1, 0],
    ] as const) {
      const line = segment(board, cell, dr, dc)
      if (line.length < 2) continue
      const key = line.map((item) => item.id).join(',')
      if (seen.has(key)) continue
      seen.add(key)
      segments.push(line)
    }
  }
  return segments
}

export function validateMove(board: BoardCell[], newCellIds: string[]): ValidationResult {
  const emptyResult = (message: string, category: ErrorCategory = 'invalid_equation_construction'): ValidationResult => ({
    ok: false,
    equations: [],
    errorCategory: category,
    message,
    errorCells: newCellIds,
    validCells: [],
    reversed: false,
    usesOrderOfOperations: false,
    points: 0,
  })

  if (!newCellIds.length) {
    return emptyResult('Najpierw umieść co najmniej jeden kafelek na planszy.')
  }

  for (const id of newCellIds) {
    const cell = getCellById(board, id)
    if (!cell?.tile) return emptyResult('Nie znaleziono umieszczonego kafelka.')
    const hasNeighbour = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ].some(([dr, dc]) => getCell(board, cell.row + dr, cell.col + dc)?.tile)
    if (!hasNeighbour) {
      return emptyResult('Nowe kafelki muszą łączyć się z równaniem już obecnym na planszy.', 'other_error')
    }
  }

  const segments = newSegments(board, newCellIds).filter((line) => line.length >= 3)
  const equationsWithEquals = segments.filter((line) =>
    line.some((cell) => cell.tile?.value === '='),
  )
  if (!equationsWithEquals.length) {
    return emptyResult('Ułóż pełne równanie z jednym znakiem „=” (minimum 3 kafelki).')
  }

  const candidateValues = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
  let bestFailure: SegmentResult | null = null
  let bestAssignments: { value: string; results: SegmentResult[] } | null = null

  for (const candidate of candidateValues) {
    const results = equationsWithEquals.map((line) => validateSegment(line, candidate))
    if (results.every((result) => result.ok)) {
      bestAssignments = { value: candidate, results }
      break
    }
    if (!bestFailure) bestFailure = results.find((result) => !result.ok) ?? null
  }

  if (!bestAssignments) {
    if (!bestFailure) return emptyResult('Nie udało się zweryfikować równania.')
    return {
      ok: false,
      equations: [bestFailure.equation],
      errorCategory: bestFailure.errorCategory,
      message: bestFailure.message ?? 'Równanie jest niepoprawne.',
      errorCells: bestFailure.cells,
      validCells: [],
      reversed: bestFailure.reversed,
      usesOrderOfOperations: bestFailure.usesOrder,
      points: 0,
    }
  }

  const newSet = new Set(newCellIds)
  const validCells = new Set<string>()
  let reversed = false
  let usesOrderOfOperations = false
  for (const result of bestAssignments.results) {
    if (!result.cells.some((id) => newSet.has(id))) continue
    result.cells.forEach((id) => validCells.add(id))
    reversed = reversed || result.reversed
    usesOrderOfOperations = usesOrderOfOperations || result.usesOrder
  }
  if (!validCells.size) {
    return emptyResult('Nowe kafelki nie tworzą kompletnego równania.')
  }
  if (!newCellIds.every((id) => validCells.has(id))) {
    return emptyResult('Każdy nowy kafelek musi należeć do poprawnego równania.')
  }

  const usedNewCells = newCellIds
    .map((id) => getCellById(board, id))
    .filter((cell): cell is BoardCell => Boolean(cell?.tile && !cell.locked))
  let basePoints = 0
  let premium = 1
  for (const cell of usedNewCells) {
    const tile = cell.tile!
    if (tile.kind === 'digit') basePoints += Number(tile.value) * 2
    else if (tile.kind === 'operator') basePoints += 5
    else basePoints += 2
    if (cell.premium && cell.premium > premium) premium = cell.premium
  }
  const points = Math.max(5, Math.round((basePoints + (reversed ? 10 : 0)) * premium))

  return {
    ok: true,
    equations: bestAssignments.results.map((result) => result.equation),
    message:
      bestAssignments.results.length > 1
        ? 'Wszystkie powstałe równania są poprawne.'
        : 'Równanie jest poprawne.',
    jokerValue: [...validCells].some((id) => getCellById(board, id)?.tile?.joker)
      ? bestAssignments.value
      : undefined,
    errorCells: [],
    validCells: [...validCells],
    reversed,
    usesOrderOfOperations,
    points,
  }
}

export function equationPreview(board: BoardCell[], cells: string[], jokerValue = '?') {
  return cells
    .map((id) => {
      const cell = getCellById(board, id)
      if (!cell?.tile) return ''
      return cell.tile.joker ? jokerValue : cell.tile.value
    })
    .join('')
}

export function formatEquation(equation: string, jokerValue?: string) {
  return equation.replace(/\?/g, jokerValue ?? '?').split('').join(' ')
}