import type { Tile } from '../types'

interface CellProps {
  tile: Tile
  isWinCell: boolean
  isClickable: boolean
  onClick: () => void
}

export function Cell({ tile, isWinCell, isClickable, onClick }: CellProps) {
  const base =
    'aspect-square flex items-center justify-center text-5xl font-black rounded-xl border-2 transition-all duration-100 select-none'
  const bg = isWinCell
    ? 'bg-surface2 border-accent shadow-[0_0_0_2px_#6c63ff]'
    : 'bg-surface border-border'
  const hover = isClickable
    ? 'cursor-pointer hover:bg-surface2 hover:scale-105 active:scale-95'
    : 'cursor-default'
  const color =
    tile === 'X' ? 'text-accent' : tile === 'O' ? 'text-accent2' : 'text-transparent'

  return (
    <div className={`${base} ${bg} ${hover} ${color}`} onClick={isClickable ? onClick : undefined}>
      {tile === 'X' ? 'X' : tile === 'O' ? 'O' : '·'}
    </div>
  )
}
