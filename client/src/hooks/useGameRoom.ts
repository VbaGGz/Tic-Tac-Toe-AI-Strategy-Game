import { useEffect, useState, useCallback, useRef } from 'react'
import type { RoomData, Tile, Board } from '../types'
import {
  watchRoom, writeMove, voteRematch, resetRoom, getSessionId,
} from '../firebase/rooms'
import {
  cloneBoard, setTile, isWinner, isFilled, opposite, computeGameState,
} from '../engine/TicTacToe'

interface UseGameRoomReturn {
  roomData: RoomData | null
  myTile: Tile | null
  isMyTurn: boolean
  connected: boolean
  opponentLeft: boolean
  makeMove: (row: number, col: number) => Promise<void>
  requestRematch: () => Promise<void>
}

export function useGameRoom(roomCode: string | null): UseGameRoomReturn {
  const [roomData, setRoomData] = useState<RoomData | null>(null)
  const [connected, setConnected] = useState(false)
  const [opponentLeft, setOpponentLeft] = useState(false)
  const sessionId = getSessionId()
  const prevPlayerO = useRef<string | null>(null)

  // Derive which tile this session controls
  const myTile: Tile | null = roomData
    ? roomData.playerX === sessionId ? 'X'
    : roomData.playerO === sessionId ? 'O'
    : null
    : null

  const isMyTurn = !!(roomData && myTile && roomData.turn === myTile && !roomData.winner && !roomData.draw)

  useEffect(() => {
    if (!roomCode) return
    setConnected(false)
    setOpponentLeft(false)

    const unsub = watchRoom(roomCode, (data) => {
      if (data === null) {
        setOpponentLeft(true)
        return
      }
      // Detect opponent disconnect: playerO was set, now gone
      if (prevPlayerO.current && !data.playerO) {
        setOpponentLeft(true)
      }
      prevPlayerO.current = data.playerO
      setRoomData(data)
      setConnected(true)
    })

    return unsub
  }, [roomCode])

  const makeMove = useCallback(async (row: number, col: number) => {
    if (!roomData || !myTile || roomData.turn !== myTile) return
    if (roomData.winner || roomData.draw) return

    const board: Board = cloneBoard(roomData.board)
    if (!setTile(board, row, col, myTile)) return

    const winner = isWinner(board, 'X') ? 'X' : isWinner(board, 'O') ? 'O' : null
    const draw = !winner && isFilled(board)
    const nextTurn: Tile = winner || draw ? myTile : opposite(myTile)

    await writeMove(
      roomCode!,
      board,
      nextTurn,
      winner,
      draw,
      roomData.moveCount + 1,
    )
  }, [roomData, myTile, roomCode])

  const requestRematch = useCallback(async () => {
    if (!roomData || !myTile) return
    const tile = myTile as 'X' | 'O'
    await voteRematch(roomCode!, tile)

    // If both voted, reset
    const votes = { ...roomData.rematchVotes, [tile]: true }
    if (votes.X && votes.O) {
      await resetRoom(roomCode!, roomData.playerX, roomData.playerO!)
    }
  }, [roomData, myTile, roomCode])

  return { roomData, myTile, isMyTurn, connected, opponentLeft, makeMove, requestRematch }
}
