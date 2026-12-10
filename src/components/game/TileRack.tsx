import { RotateCcw, Shuffle } from 'lucide-react'
import { useGame } from '../../context/GameContext'
import { cn } from '../../lib/utils'

export function TileRack({ compact = false }: { compact?: boolean }) {
  const { rack, selectedTileId, selectedEquals, selectTile, selectEquals, exchangesLeft } = useGame()
  const unused = rack.filter((tile) => !tile.used).length

  return (
    <div className={cn('rounded-lg border border-white/10 bg-white/[0.025] p-2', compact && 'p-2')}>
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">Stojak</span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-medium text-white/45">
            {unused}/9 kafelków
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[9px] text-white/35">
          <Shuffle className="h-2.5 w-2.5" />
          wymiany: {exchangesLeft}
        </span>
      </div>

      <div className="grid grid-cols-9 gap-1 sm:gap-1.5">
        {rack.map((tile) => {
          const isSelected = selectedTileId === tile.id
          const isUsed = tile.used
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => selectTile(tile.id)}
              disabled={isUsed}
              aria-pressed={isSelected}
              aria-label={
                isUsed
                  ? `Kafelek ${tile.value} jest już na planszy`
                  : `Wybierz kafelek ${tile.value}`
              }
              className={cn(
                'relative flex aspect-[0.88] items-center justify-center rounded-[4px] border font-display text-sm font-bold shadow-tile transition duration-150 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-1 focus-visible:ring-offset-navy',
                tile.kind === 'digit' && 'border-[#e7dfcd] bg-[#F6F1E4] text-[#17243B]',
                tile.kind === 'operator' && 'border-primary-400 bg-gradient-to-br from-primary-400 to-primary-600 text-white',
                isSelected && '-translate-y-1 border-gold ring-2 ring-gold ring-offset-2 ring-offset-navy',
                isUsed && 'cursor-default border-dashed border-white/10 bg-transparent text-transparent shadow-none',
              )}
            >
              {isUsed ? (
                <span className="text-[7px] font-medium uppercase tracking-wider text-white/20">na planszy</span>
              ) : (
                <span className="text-[13px] leading-none sm:text-sm">{tile.value}</span>
              )}
              {!isUsed && tile.kind === 'operator' ? (
                <span className="absolute bottom-0.5 left-0 right-0 text-center text-[5px] font-medium uppercase tracking-[0.12em] text-white/35">
                  działanie
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={selectEquals}
          aria-pressed={selectedEquals}
          aria-label="Wybierz znak równości — dostępny zawsze"
          className={cn(
            'flex h-8 flex-1 items-center justify-center gap-2 rounded-md border border-gold/40 bg-gold/[0.08] px-3 text-[11px] font-semibold text-gold transition hover:bg-gold/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold',
            selectedEquals && 'border-gold bg-gold text-navy',
          )}
        >
          <span className="font-display text-base font-extrabold leading-none">=</span>
          <span>Znak równości</span>
          <span className={cn('text-[9px] font-medium', selectedEquals ? 'text-navy/60' : 'text-gold/50')}>
            zawsze dostępny
          </span>
        </button>
        {selectedTileId || selectedEquals ? (
          <button
            type="button"
            onClick={() => {
              if (selectedTileId) selectTile(selectedTileId)
              if (selectedEquals) selectEquals()
            }}
            aria-label="Anuluj wybór kafelka"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-white/50 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  )
}