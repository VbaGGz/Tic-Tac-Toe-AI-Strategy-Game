import type { Tile, Board, GameState, Move } from '../types'

export const BOARD_SIZE = 3

export function emptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill('SPACE') as Tile[]
  )
}

export function cloneBoard(board: Board): Board {
  return board.map(row => [...row])
}

export function setTile(board: Board, row: number, col: number, tile: Tile): boolean {
  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return false
  if (board[row][col] !== 'SPACE') return false
  board[row][col] = tile
  return true
}

export function clearTile(board: Board, row: number, col: number): void {
  board[row][col] = 'SPACE'
}

export function isFilled(board: Board): boolean {
  return board.every(row => row.every(c => c !== 'SPACE'))
}

export function isWinner(board: Board, tile: Tile): boolean {
  const N = BOARD_SIZE
  for (let i = 0; i < N; i++)
    if (board[i].every(c => c === tile)) return true
  for (let j = 0; j < N; j++)
    if ([0, 1, 2].every(i => board[i][j] === tile)) return true
  if ([0, 1, 2].every(i => board[i][i] === tile)) return true
  if ([0, 1, 2].every(i => board[i][N - 1 - i] === tile)) return true
  return false
}

export function opposite(tile: Tile): Tile {
  return tile === 'X' ? 'O' : 'X'
}

export function emptyCells(board: Board): Move[] {
  const cells: Move[] = []
  for (let i = 0; i < BOARD_SIZE; i++)
    for (let j = 0; j < BOARD_SIZE; j++)
      if (board[i][j] === 'SPACE') cells.push({ row: i, col: j })
  return cells
}

export function computeGameState(board: Board, turn: Tile, moveCount: number): GameState {
  const winner = isWinner(board, 'X') ? 'X' : isWinner(board, 'O') ? 'O' : null
  const draw = !winner && isFilled(board)
  return { board: cloneBoard(board), turn, winner, draw, moveCount }
}

export function findWinLine(board: Board): [number, number][] | null {
  const N = BOARD_SIZE
  for (const t of ['X', 'O'] as Tile[]) {
    for (let i = 0; i < N; i++)
      if (board[i].every(c => c === t)) return [[i,0],[i,1],[i,2]]
    for (let j = 0; j < N; j++)
      if ([0,1,2].every(i => board[i][j] === t)) return [[0,j],[1,j],[2,j]]
    if ([0,1,2].every(i => board[i][i] === t)) return [[0,0],[1,1],[2,2]]
    if ([0,1,2].every(i => board[i][N-1-i] === t)) return [[0,2],[1,1],[2,0]]
  }
  return null
}
