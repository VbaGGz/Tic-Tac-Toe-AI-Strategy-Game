import type { Tile, Board, Move, Difficulty } from '../types'
import { BOARD_SIZE, setTile, clearTile, isWinner, isFilled, opposite, emptyCells } from './TicTacToe'

export class Bot {
  readonly tile: Tile
  private opp: Tile

  constructor(tile: Tile) {
    this.tile = tile
    this.opp = opposite(tile)
  }

  getBestMove(board: Board, difficulty: Difficulty = 'hard'): Move | null {
    const cells = emptyCells(board)
    if (cells.length === 0) return null

    if (difficulty === 'easy') {
      return cells[Math.floor(Math.random() * cells.length)]
    }

    if (difficulty === 'medium') {
      // 60% chance of optimal play, else random
      if (Math.random() > 0.6) {
        return cells[Math.floor(Math.random() * cells.length)]
      }
    }

    // Hard: full minimax with alpha-beta pruning
    let best = -Infinity
    const bestMoves: Move[] = []

    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (setTile(board, i, j, this.tile)) {
          const value = this.minMax(board, 0, -Infinity, Infinity, false)
          clearTile(board, i, j)
          if (value > best) {
            best = value
            bestMoves.length = 0
            bestMoves.push({ row: i, col: j })
          } else if (value === best) {
            bestMoves.push({ row: i, col: j })
          }
        }
      }
    }

    if (bestMoves.length === 0) return null
    return bestMoves[Math.floor(Math.random() * bestMoves.length)]
  }

  // Minimax with alpha-beta pruning — faithful port of Bot.java
  minMax(board: Board, depth: number, alpha: number, beta: number, isMax: boolean): number {
    if (isWinner(board, this.tile))  return 10 - depth
    if (isWinner(board, this.opp))   return -10 + depth
    if (isFilled(board))             return 0

    if (isMax) {
      let low = -Infinity
      outer:
      for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
          if (setTile(board, i, j, this.tile)) {
            low = Math.max(low, this.minMax(board, depth + 1, alpha, beta, false))
            alpha = Math.max(low, alpha)
            clearTile(board, i, j)
            if (alpha >= beta) break outer
          }
        }
      }
      return low
    } else {
      let high = Infinity
      outer:
      for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
          if (setTile(board, i, j, this.opp)) {
            high = Math.min(high, this.minMax(board, depth + 1, alpha, beta, true))
            beta = Math.min(high, beta)
            clearTile(board, i, j)
            if (alpha >= beta) break outer
          }
        }
      }
      return high
    }
  }
}
