import {
  ref, set, get, update, onValue, onDisconnect,
  serverTimestamp, off,
} from 'firebase/database'
import { db } from './config'
import type { RoomData, Board, Tile } from '../types'
import { emptyBoard } from '../engine/TicTacToe'

function roomRef(code: string) {
  return ref(db!, `rooms/${code}`)
}

function matchRef(sessionId: string) {
  return ref(db!, `matchmaking/${sessionId}`)
}

/** Generate a random 6-character uppercase room code */
export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('')
}

/** Generate a session-scoped player ID (survives page refreshes via sessionStorage) */
export function getSessionId(): string {
  let id = sessionStorage.getItem('ttt_session')
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36)
    sessionStorage.setItem('ttt_session', id)
  }
  return id
}

/** Create a new room. Returns the room code. */
export async function createRoom(): Promise<string> {
  if (!db) throw new Error('Firebase not configured')
  const sessionId = getSessionId()
  const code = generateRoomCode()
  const data: RoomData = {
    roomCode: code,
    board: emptyBoard() as Board,
    turn: 'X',
    winner: null,
    draw: false,
    moveCount: 0,
    playerX: sessionId,
    playerO: null,
    rematchVotes: { X: false, O: false },
    createdAt: Date.now(),
  }
  await set(roomRef(code), data)
  // Clean up room when creator disconnects before opponent joins
  onDisconnect(roomRef(code)).remove()
  return code
}

/** Join an existing room as O. Returns the RoomData. */
export async function joinRoom(code: string): Promise<RoomData> {
  if (!db) throw new Error('Firebase not configured')
  const sessionId = getSessionId()
  const snap = await get(roomRef(code.toUpperCase()))
  if (!snap.exists()) throw new Error('Room not found')
  const data = snap.val() as RoomData
  if (data.playerO && data.playerO !== sessionId)
    throw new Error('Room is full')
  if (data.playerX === sessionId)
    throw new Error('You created this room — share the code with a friend')
  await update(roomRef(code.toUpperCase()), { playerO: sessionId })
  // Cancel the auto-remove set by host
  onDisconnect(roomRef(code.toUpperCase())).cancel()
  return { ...data, playerO: sessionId }
}

/** Subscribe to real-time room updates. Returns an unsubscribe function. */
export function watchRoom(code: string, cb: (data: RoomData | null) => void): () => void {
  if (!db) return () => {}
  const r = roomRef(code.toUpperCase())
  const listener = onValue(r, snap => cb(snap.exists() ? (snap.val() as RoomData) : null))
  return () => off(r, 'value', listener)
}

/** Write a move to Firebase (server-side turn validation is in the rules) */
export async function writeMove(
  code: string,
  board: Board,
  nextTurn: Tile,
  winner: Tile | null,
  draw: boolean,
  moveCount: number,
): Promise<void> {
  if (!db) return
  await update(roomRef(code), { board, turn: nextTurn, winner, draw, moveCount })
}

/** Vote for a rematch */
export async function voteRematch(code: string, tile: 'X' | 'O'): Promise<void> {
  if (!db) return
  await update(roomRef(code), { [`rematchVotes/${tile}`]: true })
}

/** Reset the room for a new game */
export async function resetRoom(code: string, currentPlayerX: string, currentPlayerO: string): Promise<void> {
  if (!db) return
  await update(roomRef(code), {
    board: emptyBoard(),
    turn: 'X',
    winner: null,
    draw: false,
    moveCount: 0,
    rematchVotes: { X: false, O: false },
    playerX: currentPlayerX,
    playerO: currentPlayerO,
  })
}

// ── Quick Match (simple matchmaking queue) ────────────────────
export async function joinMatchmaking(): Promise<string> {
  if (!db) throw new Error('Firebase not configured')
  const sessionId = getSessionId()
  const queueRef = ref(db, 'matchmaking')
  const snap = await get(queueRef)
  const waiting: Record<string, { sessionId: string; code: string }> = snap.val() ?? {}

  // Look for a waiting player that isn't us
  const entry = Object.values(waiting).find(v => v.sessionId !== sessionId)
  if (entry) {
    // Remove them from queue and join their room
    await set(ref(db, `matchmaking/${entry.sessionId}`), null)
    return entry.code
  }

  // We're the first — create a room and wait
  const code = generateRoomCode()
  const data: RoomData = {
    roomCode: code,
    board: emptyBoard() as Board,
    turn: 'X',
    winner: null,
    draw: false,
    moveCount: 0,
    playerX: sessionId,
    playerO: null,
    rematchVotes: { X: false, O: false },
    createdAt: Date.now(),
  }
  await set(roomRef(code), data)
  await set(ref(db, `matchmaking/${sessionId}`), { sessionId, code })
  // Clean up if we leave
  onDisconnect(ref(db, `matchmaking/${sessionId}`)).remove()
  return code
}

export function watchMatchmaking(code: string, mySessionId: string, onMatched: () => void): () => void {
  if (!db) return () => {}
  const r = roomRef(code)
  const listener = onValue(r, snap => {
    const data = snap.val() as RoomData | null
    if (data?.playerO && data.playerO !== mySessionId) {
      onMatched()
    }
  })
  return () => off(r, 'value', listener)
}
