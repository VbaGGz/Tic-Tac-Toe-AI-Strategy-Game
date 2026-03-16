import type { Board as BoardType } from '../types'
import { Cell } from './Cell'

interface BoardProps {
  board: BoardType
  winLine: [number, number][] | null
  onCellClick: (row: number, col: number) => void
  /** Which cells are clickable right now */
  canPlay: boolean
}

export function Board({ board, winLine, onCellClick, canPlay }: BoardProps) {
  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-xs mx-auto">
      {board.map((row, i) =>
        row.map((tile, j) => {
          const isWin = winLine?.some(([r, c]) => r === i && c === j) ?? false
          const isClickable = canPlay && tile === 'SPACE'
          return (
            <Cell
              key={`${i}-${j}`}
              tile={tile}
              isWinCell={isWin}
              isClickable={isClickable}
              onClick={() => onCellClick(i, j)}
            />
          )
        })
      )}
    </div>
  )
}
