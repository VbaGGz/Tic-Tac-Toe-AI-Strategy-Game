export type Tile = 'X' | 'O' | 'SPACE'
export type Board = Tile[][]
export type Difficulty = 'easy' | 'medium' | 'hard'
export type GameMode = 'ai' | 'online'
export type Screen = 'lobby' | 'game'

export interface Move {
  row: number
  col: number
}

export interface GameState {
  board: Board
  turn: Tile
  winner: Tile | null
  draw: boolean
  moveCount: number
}

export interface RoomData {
  roomCode: string
  board: Board
  turn: Tile
  winner: Tile | null
  draw: boolean
  moveCount: number
  playerX: string       // session ID of X player
  playerO: string | null  // null until second player joins
  rematchVotes: { X: boolean; O: boolean }
  createdAt: number
}

export interface ChatMessage {
  sender: 'X' | 'O'
  text: string
  ts: number
}
