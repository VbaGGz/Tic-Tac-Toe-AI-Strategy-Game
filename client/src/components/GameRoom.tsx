import { useState, useEffect, useCallback, useRef } from 'react'
import type { Difficulty, Tile, Board as BoardType } from '../types'
import { Board } from './Board'
import { StatusBar } from './StatusBar'
import { Bot } from '../engine/Bot'
import {
  emptyBoard, cloneBoard, setTile, computeGameState, findWinLine,
} from '../engine/TicTacToe'
import { useGameRoom } from '../hooks/useGameRoom'
import { watchMatchmaking, getSessionId } from '../firebase/rooms'

// ── Shared score display ──────────────────────────────────────
function ScoreBoard({ scores }: { scores: Record<string, number> }) {
  return (
    <div className="flex justify-center gap-6 text-sm">
      {Object.entries(scores).map(([label, val]) => (
        <div key={label} className="flex flex-col items-center">
          <span className="text-gray-400">{label}</span>
          <span className="text-2xl font-black text-white">{val}</span>
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  AI GAME
// ─────────────────────────────────────────────────────────────
interface AIGameProps {
  difficulty: Difficulty
  onLeave: () => void
}

export function AIGame({ difficulty, onLeave }: AIGameProps) {
  const [board, setBoard] = useState<BoardType>(emptyBoard())
  const [turn, setTurn] = useState<Tile>('X')
  const [winner, setWinner] = useState<Tile | null>(null)
  const [draw, setDraw] = useState(false)
  const [scores, setScores] = useState({ 'You (X)': 0, 'AI (O)': 0, Draw: 0 })
  const [thinking, setThinking] = useState(false)
  const bot = useRef(new Bot('O'))

  const winLine = findWinLine(board)

  const applyMove = useCallback((b: BoardType, tile: Tile, row: number, col: number) => {
    const next = cloneBoard(b)
    if (!setTile(next, row, col, tile)) return null
    return next
  }, [])

  const endGame = useCallback((b: BoardType, nextTurn: Tile, s: typeof scores) => {
    const state = computeGameState(b, nextTurn, 0)
    if (state.winner) {
      setWinner(state.winner)
      setScores(prev => ({
        ...prev,
        [state.winner === 'X' ? 'You (X)' : 'AI (O)']: prev[state.winner === 'X' ? 'You (X)' : 'AI (O)'] + 1,
      }))
      return true
    }
    if (state.draw) {
      setDraw(true)
      setScores(prev => ({ ...prev, Draw: prev.Draw + 1 }))
      return true
    }
    return false
  }, [])

  const handleCellClick = useCallback((row: number, col: number) => {
    if (winner || draw || turn !== 'X' || thinking) return
    const next = applyMove(board, 'X', row, col)
    if (!next) return
    setBoard(next)
    if (endGame(next, 'O', scores)) return
    setTurn('O')
    setThinking(true)
    setTimeout(() => {
      const move = bot.current.getBestMove(next, difficulty)
      if (move) {
        const after = applyMove(next, 'O', move.row, move.col)!
        setBoard(after)
        endGame(after, 'X', scores)
        setTurn('X')
      }
      setThinking(false)
    }, 120)
  }, [board, turn, winner, draw, difficulty, thinking, applyMove, endGame, scores])

  function reset() {
    setBoard(emptyBoard())
    setTurn('X')
    setWinner(null)
    setDraw(false)
    setThinking(false)
  }

  const statusMsg = thinking
    ? 'AI is thinking…'
    : winner ? (winner === 'X' ? 'You win!' : 'AI wins!')
    : draw ? 'Draw — perfect play!'
    : turn === 'X' ? 'Your turn (X)' : 'AI is playing…'
  const statusVariant = winner
    ? (winner === 'X' ? 'win' : 'lose')
    : draw ? 'draw' : 'default'

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col items-center justify-center p-4 gap-6">
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onLeave} className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Back
          </button>
          <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
            vs AI · {difficulty}
          </span>
        </div>

        <ScoreBoard scores={scores} />

        <div className="my-6">
          <StatusBar message={statusMsg} variant={statusVariant} />
        </div>

        <Board
          board={board}
          winLine={winLine}
          onCellClick={handleCellClick}
          canPlay={!winner && !draw && turn === 'X' && !thinking}
        />

        {(winner || draw) && (
          <button
            onClick={reset}
            className="mt-6 w-full py-3 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl transition-colors"
          >
            Play Again
          </button>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
//  ONLINE GAME
// ─────────────────────────────────────────────────────────────
interface OnlineGameProps {
  roomCode: string
  isCreator: boolean
  onLeave: () => void
}

export function OnlineGame({ roomCode, isCreator, onLeave }: OnlineGameProps) {
  const { roomData, myTile, isMyTurn, connected, opponentLeft, makeMove, requestRematch } = useGameRoom(roomCode)
  const [copied, setCopied] = useState(false)
  const [waitingForOpponent, setWaitingForOpponent] = useState(isCreator)
  const sessionId = getSessionId()

  useEffect(() => {
    if (!roomData?.playerO) return
    setWaitingForOpponent(false)
    // Stop the matchmaking watch once opponent joined
  }, [roomData?.playerO])

  // Watch matchmaking if we created via Quick Match
  useEffect(() => {
    if (!isCreator || !waitingForOpponent) return
    const unsub = watchMatchmaking(roomCode, sessionId, () => setWaitingForOpponent(false))
    return unsub
  }, [roomCode, isCreator, waitingForOpponent, sessionId])

  function copyCode() {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  if (!connected && !opponentLeft) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Connecting…</p>
        </div>
      </div>
    )
  }

  if (opponentLeft) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-accent2 text-lg font-bold">Opponent left the game</p>
        <button onClick={onLeave} className="px-8 py-3 bg-surface border border-border text-white font-bold rounded-xl hover:border-accent transition-colors">
          Back to Lobby
        </button>
      </div>
    )
  }

  if (waitingForOpponent) {
    return (
      <div className="min-h-screen bg-[#0f1117] flex flex-col items-center justify-center p-4 gap-6">
        <div className="text-center">
          <div className="flex gap-1 justify-center mb-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 bg-accent rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <p className="text-white font-bold text-lg mb-1">Waiting for opponent…</p>
          <p className="text-gray-400 text-sm">Share this code with a friend</p>
        </div>
        <button
          onClick={copyCode}
          className="px-8 py-4 bg-surface border-2 border-accent rounded-2xl font-mono text-3xl font-black text-accent tracking-widest hover:bg-surface2 transition-colors"
        >
          {roomCode}
        </button>
        <p className="text-xs text-gray-500">{copied ? '✓ Copied!' : 'Click to copy'}</p>
        <button onClick={onLeave} className="text-gray-500 hover:text-gray-300 text-sm transition-colors mt-2">
          Cancel
        </button>
      </div>
    )
  }

  if (!roomData) return null

  const winLine = findWinLine(roomData.board)
  const board = roomData.board
  const winner = roomData.winner
  const draw = roomData.draw

  const myVoted = myTile ? roomData.rematchVotes[myTile as 'X' | 'O'] : false
  const oppTile = myTile ? (myTile === 'X' ? 'O' : 'X') : null
  const oppVoted = oppTile ? roomData.rematchVotes[oppTile] : false

  let statusMsg = ''
  let statusVariant: 'default' | 'win' | 'lose' | 'draw' | 'waiting' = 'default'

  if (winner) {
    if (winner === myTile) { statusMsg = 'You win! 🎉'; statusVariant = 'win' }
    else { statusMsg = 'You lose'; statusVariant = 'lose' }
  } else if (draw) {
    statusMsg = 'Draw!'; statusVariant = 'draw'
  } else if (isMyTurn) {
    statusMsg = `Your turn (${myTile})`
  } else {
    statusMsg = "Opponent's turn…"; statusVariant = 'waiting'
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col items-center justify-center p-4 gap-6">
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onLeave} className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Leave
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-500">{roomCode}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${myTile === 'X' ? 'bg-accent/20 text-accent' : 'bg-accent2/20 text-accent2'}`}>
              You are {myTile}
            </span>
          </div>
        </div>

        <div className="mb-6">
          <StatusBar message={statusMsg} variant={statusVariant} />
        </div>

        <Board
          board={board}
          winLine={winLine}
          onCellClick={(r, c) => isMyTurn && makeMove(r, c)}
          canPlay={isMyTurn}
        />

        {(winner || draw) && (
          <div className="mt-6 space-y-2">
            <button
              onClick={requestRematch}
              disabled={myVoted}
              className="w-full py-3 bg-accent hover:bg-accent/90 disabled:opacity-50 text-white font-bold rounded-xl transition-colors"
            >
              {myVoted ? (oppVoted ? 'Starting…' : 'Waiting for opponent…') : 'Rematch'}
            </button>
            <button
              onClick={onLeave}
              className="w-full py-3 bg-surface border border-border text-gray-300 font-bold rounded-xl hover:border-gray-500 transition-colors"
            >
              Back to Lobby
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
