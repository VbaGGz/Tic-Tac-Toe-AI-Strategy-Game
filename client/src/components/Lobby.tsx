import { useState } from 'react'
import type { Difficulty, GameMode } from '../types'
import { firebaseConfigured } from '../firebase/config'
import {
  createRoom, joinRoom, joinMatchmaking, getSessionId,
} from '../firebase/rooms'

interface LobbyProps {
  onStartAI: (difficulty: Difficulty) => void
  onStartOnline: (roomCode: string, asCreator: boolean) => void
}

export function Lobby({ onStartAI, onStartOnline }: LobbyProps) {
  const [tab, setTab] = useState<GameMode>('ai')
  const [difficulty, setDifficulty] = useState<Difficulty>('hard')
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    setError('')
    setLoading(true)
    try {
      const code = await createRoom()
      onStartOnline(code, true)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create room')
    } finally {
      setLoading(false)
    }
  }

  async function handleJoin() {
    if (joinCode.trim().length < 6) { setError('Enter the 6-character room code'); return }
    setError('')
    setLoading(true)
    try {
      await joinRoom(joinCode.trim().toUpperCase())
      onStartOnline(joinCode.trim().toUpperCase(), false)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not join room')
    } finally {
      setLoading(false)
    }
  }

  async function handleQuickMatch() {
    setError('')
    setLoading(true)
    try {
      const code = await joinMatchmaking()
      // Determine if we're creator or joiner by checking session
      const snap = await import('firebase/database').then(({ get, ref }) =>
        get(ref((await import('../firebase/config')).db!, `rooms/${code}`))
      )
      const data = snap.val()
      const isCreator = data?.playerX === getSessionId()
      onStartOnline(code, isCreator)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Matchmaking failed')
    } finally {
      setLoading(false)
    }
  }

  const difficultyOpts: { value: Difficulty; label: string; desc: string }[] = [
    { value: 'easy',   label: 'Easy',   desc: 'Random moves' },
    { value: 'medium', label: 'Medium', desc: '60% optimal' },
    { value: 'hard',   label: 'Hard',   desc: 'Unbeatable AI' },
  ]

  return (
    <div className="min-h-screen bg-[#0f1117] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">Tic-Tac-Toe AI</h1>
          <p className="text-gray-400 text-sm">Minimax + Alpha-Beta Pruning</p>
          <span className="inline-block mt-2 px-3 py-1 text-xs font-bold bg-accent/20 text-accent rounded-full">
            Unbeatable AI • Online Multiplayer
          </span>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-border mb-6">
          {(['ai', 'online'] as GameMode[]).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError('') }}
              className={`flex-1 py-3 text-sm font-bold transition-colors
                ${tab === t ? 'bg-accent text-white' : 'bg-surface text-gray-400 hover:text-white'}`}
            >
              {t === 'ai' ? '🤖 vs AI' : '🌐 Online'}
            </button>
          ))}
        </div>

        <div className="bg-surface rounded-2xl border border-border p-6 space-y-4">
          {tab === 'ai' && (
            <>
              <p className="text-sm text-gray-400 font-medium">Difficulty</p>
              <div className="grid grid-cols-3 gap-2">
                {difficultyOpts.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setDifficulty(value)}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all
                      ${difficulty === value
                        ? 'border-accent bg-accent/10 text-accent'
                        : 'border-border text-gray-400 hover:border-gray-500'}`}
                  >
                    <span className="font-bold text-sm">{label}</span>
                    <span className="text-xs mt-1 opacity-70">{desc}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => onStartAI(difficulty)}
                className="w-full py-3 bg-accent hover:bg-accent/90 text-white font-bold rounded-xl transition-colors mt-2"
              >
                Play vs AI
              </button>
            </>
          )}

          {tab === 'online' && !firebaseConfigured && (
            <div className="text-center py-4">
              <p className="text-yellow-400 font-semibold mb-2">Firebase not configured</p>
              <p className="text-gray-400 text-sm">
                Set up Firebase environment variables to enable online play.
                See <code className="text-accent">README.md</code> for instructions.
              </p>
            </div>
          )}

          {tab === 'online' && firebaseConfigured && (
            <>
              <button
                onClick={handleCreate}
                disabled={loading}
                className="w-full py-3 bg-accent hover:bg-accent/90 disabled:opacity-50 text-white font-bold rounded-xl transition-colors"
              >
                {loading ? 'Creating…' : '+ Create Room'}
              </button>

              <div className="flex gap-2">
                <input
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  placeholder="Room code"
                  className="flex-1 bg-surface2 border border-border rounded-xl px-4 py-3 text-white text-sm font-mono tracking-widest placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-accent"
                />
                <button
                  onClick={handleJoin}
                  disabled={loading}
                  className="px-5 py-3 bg-surface2 hover:bg-border disabled:opacity-50 text-white font-bold rounded-xl border border-border transition-colors"
                >
                  Join
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-surface px-3 text-xs text-gray-500">or</span>
                </div>
              </div>

              <button
                onClick={handleQuickMatch}
                disabled={loading}
                className="w-full py-3 border border-border hover:border-accent disabled:opacity-50 text-gray-300 hover:text-accent font-bold rounded-xl transition-colors"
              >
                ⚡ Quick Match
              </button>
            </>
          )}

          {error && (
            <p className="text-accent2 text-sm text-center font-medium">{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
