import { useMemo, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { BOARD_SIZE, COLUMNS } from '../../game/engine'
import { cn } from '../../lib/utils'

const premiumStyles: Record<number, string> = {
  5: 'border-teal-400/20 bg-teal-400/[0.07] text-teal-300/70',
  10: 'border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-300/80',
  20: 'border-gold/30 bg-gold/[0.09] text-gold/90',
}

export function GameBoard({ compact = false }: { compact?: boolean }) {
  const { board, feedback, newCellIds, placeOnCell, removeTile, selectedEquals, selectedTileId } = useGame()
  const [focusId, setFocusId] = useState('H8')
  const gridRef = useRef<HTMLDivElement>(null)
  const validSet = useMemo(() => new Set(feedback.validCells ?? []), [feedback.validCells])
  const errorSet = useMemo(() => new Set(feedback.errorCells ?? []), [feedback.errorCells])
  const newSet = useMemo(() => new Set(newCellIds), [newCellIds])
  const hasSelection = Boolean(selectedTileId || selectedEquals)

  const handleKeyDown = (event: React.KeyboardEvent, row: number, col: number) => {
    let nextRow = row
    let nextCol = col
    if (event.key === 'ArrowUp') nextRow = Math.max(0, row - 1)
    else if (event.key === 'ArrowDown') nextRow = Math.min(BOARD_SIZE - 1, row + 1)
    else if (event.key === 'ArrowLeft') nextCol = Math.max(0, col - 1)
    else if (event.key === 'ArrowRight') nextCol = Math.min(BOARD_SIZE - 1, col + 1)
    else if (event.key === 'Home') nextCol = 0
    else if (event.key === 'End') nextCol = BOARD_SIZE - 1
    else return
    event.preventDefault()
    const id = `${COLUMNS[nextCol]}${nextRow + 1}`
    setFocusId(id)
    const button = gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${id}"]`)
    button?.focus()
  }

  return (
    <div className="board-shell w-full select-none">
      <div className="mb-2 flex items-center justify-between gap-3 px-0.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-400" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
            Plansza 15 × 15
          </span>
        </div>
        <span className="text-[10px] font-medium text-white/35">
          {hasSelection ? 'Wskaż pole na planszy' : 'Dotknij kafelka, aby go usunąć'}
        </span>
      </div>

      <p className="sr-only">
        Plansza 15 na 15. Użyj klawiszy strzałek, aby poruszać się między polami, oraz Enter lub spacji,
        aby położyć albo usunąć kafelek. Fokus zaczyna się na polu H8.
      </p>
      <div
        ref={gridRef}
        className={cn(
          'rounded-xl border border-white/10 bg-[#081422] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_60px_-30px_rgba(0,0,0,0.8)] sm:p-2.5',
          compact && 'p-1.5',
        )}
      >
        <div className="grid grid-cols-[0.72fr_repeat(15,1fr)] gap-[2px] sm:gap-[3px]">
          <div aria-hidden="true" />
          {COLUMNS.map((column) => (
            <div
              key={column}
              aria-hidden="true"
              className="board-coord flex items-center justify-center pb-1 font-mono font-medium text-white/25"
            >
              {column}
            </div>
          ))}

          {Array.from({ length: BOARD_SIZE }, (_, rowIndex) => (
            <BoardRow
              key={rowIndex}
              rowIndex={rowIndex}
              board={board}
              validSet={validSet}
              errorSet={errorSet}
              newSet={newSet}
              focusId={focusId}
              hasSelection={hasSelection}
              onKeyDown={handleKeyDown}
              onCellActivate={(cellId, occupied) => {
                setFocusId(cellId)
                if (occupied) removeTile(cellId)
                else placeOnCell(cellId)
              }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-0.5 text-[10px] text-white/35">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px] border border-gold/40 bg-gold/15" />
          Pole premiowe ×5 / ×10 / ×20
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-gold/60" />
          Wielki Joker w H8
        </span>
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <span className="h-2 w-2 rounded-[2px] border border-white/20 bg-white/10" />
          Kafelek startowy
        </span>
      </div>
    </div>
  )
}

function BoardRow({
  rowIndex,
  board,
  validSet,
  errorSet,
  newSet,
  focusId,
  hasSelection,
  onKeyDown,
  onCellActivate,
}: {
  rowIndex: number
  board: ReturnType<typeof useGame>['board']
  validSet: Set<string>
  errorSet: Set<string>
  newSet: Set<string>
  focusId: string
  hasSelection: boolean
  onKeyDown: (event: React.KeyboardEvent, row: number, col: number) => void
  onCellActivate: (cellId: string, occupied: boolean) => void
}) {
  const cells = board.slice(rowIndex * BOARD_SIZE, rowIndex * BOARD_SIZE + BOARD_SIZE)
  return (
    <>
      <div
        aria-hidden="true"
        className="board-coord flex items-center justify-center pr-1 font-mono font-medium text-white/25"
      >
        {rowIndex + 1}
      </div>
      {cells.map((cell) => {
        const isCenter = cell.id === 'H8'
        const isValid = validSet.has(cell.id)
        const isError = errorSet.has(cell.id)
        const isNew = newSet.has(cell.id)
        const tile = cell.tile
        const premium = cell.premium
        const label = tile
          ? cell.locked
            ? `Kafelek ${tile.joker ? 'Wielki Joker' : tile.value}, pole ${cell.id}, zatwierdzony`
            : `Kafelek ${tile.joker ? 'Wielki Joker' : tile.value}, pole ${cell.id}, do cofnięcia`
          : `Puste pole ${cell.id}${premium ? `, premia ×${premium}` : ''}${isCenter ? ', Wielki Joker' : ''}`
        return (
          <button
            key={cell.id}
            type="button"
            data-cell={cell.id}
            tabIndex={cell.id === focusId ? 0 : -1}
            aria-label={label}
            aria-pressed={isNew || undefined}
            onClick={() => onCellActivate(cell.id, Boolean(tile))}
            onFocus={() => undefined}
            onKeyDown={(event) => onKeyDown(event, cell.row, cell.col)}
            className={cn(
              'group relative flex aspect-square items-center justify-center rounded-[3px] border transition duration-150 sm:rounded-[4px]',
              'focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-1 focus-visible:ring-offset-[#081422]',
              tile
                ? 'cursor-pointer border-white/10'
                : 'border-white/[0.055] bg-white/[0.022]',
              !tile && premium ? premiumStyles[premium] : '',
              !tile && !premium && !isCenter && 'hover:border-white/15 hover:bg-white/[0.05]',
              !tile && hasSelection && 'hover:border-cyan/50 hover:bg-cyan/10',
              isCenter && !tile && 'border-gold/25 bg-gold/[0.06]',
              isNew && 'ring-1 ring-gold/70',
              cell.id === focusId && !tile && 'ring-1 ring-cyan/30',
              isValid && 'border-teal-400/70 ring-1 ring-teal-400/60',
              isError && 'border-red-400/80 bg-red-500/10 ring-1 ring-red-400/60',
            )}
          >
            {tile ? (
              <TileFace tile={tile} locked={cell.locked} premium={premium} />
            ) : premium ? (
              <span className="board-premium font-semibold tracking-tight">×{premium}</span>
            ) : isCenter ? (
              <span className="flex flex-col items-center gap-0.5 text-gold/60">
                <Sparkles className="h-[42%] w-[42%] min-h-2 min-w-2" />
                <span className="board-joker-label hidden font-semibold uppercase tracking-wide sm:block">Joker</span>
              </span>
            ) : null}
            {isCenter && tile ? (
              <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
            ) : null}
            {isNew ? (
              <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-gold shadow" aria-hidden="true" />
            ) : null}
          </button>
        )
      })}
    </>
  )
}

function TileFace({
  tile,
  locked,
  premium,
}: {
  tile: NonNullable<ReturnType<typeof useGame>['board'][number]['tile']>
  locked?: boolean
  premium?: number
}) {
  const isOperator = tile.kind === 'operator'
  const isEquals = tile.kind === 'equals'
  const isJoker = tile.joker
  return (
    <span
      className={cn(
        'relative flex h-[88%] w-[88%] items-center justify-center rounded-[2px] font-display font-bold shadow-[0_2px_4px_rgba(0,0,0,0.35)] sm:rounded-[3px]',
        'board-glyph',
        isEquals
          ? 'bg-gold text-navy'
          : isJoker
            ? 'bg-gradient-to-br from-gold-200 via-gold-400 to-gold-500 text-navy'
            : isOperator
              ? 'bg-gradient-to-br from-primary-400 to-primary-600 text-white'
              : 'bg-[#F6F1E4] text-[#17243B]',
        locked && 'opacity-100',
      )}
    >
      {isJoker ? (
        <>
          <Sparkles className="h-[52%] w-[52%]" strokeWidth={2.2} />
          {tile.inferred ? (
            <span className="absolute bottom-0 right-0.5 text-[7px] font-extrabold leading-none text-navy/70">
              {tile.inferred}
            </span>
          ) : null}
        </>
      ) : (
        tile.value
      )}
      {premium && !isJoker ? (
        <span className="absolute -right-0.5 -top-0.5 rounded-[2px] bg-navy/80 px-[2px] text-[5px] font-bold leading-[8px] text-gold/90">
          ×{premium}
        </span>
      ) : null}
      {locked && !isJoker ? (
        <span className="absolute bottom-[2px] left-1/2 h-[1.5px] w-1/3 -translate-x-1/2 rounded-full bg-current opacity-15" aria-hidden="true" />
      ) : null}
    </span>
  )
}