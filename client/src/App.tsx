import { useState } from 'react'
import type { Difficulty, Screen } from './types'
import { Lobby } from './components/Lobby'
import { AIGame, OnlineGame } from './components/GameRoom'

type AppState =
  | { screen: 'lobby' }
  | { screen: 'ai'; difficulty: Difficulty }
  | { screen: 'online'; roomCode: string; isCreator: boolean }

export default function App() {
  const [state, setState] = useState<AppState>({ screen: 'lobby' })

  if (state.screen === 'ai') {
    return (
      <AIGame
        difficulty={state.difficulty}
        onLeave={() => setState({ screen: 'lobby' })}
      />
    )
  }

  if (state.screen === 'online') {
    return (
      <OnlineGame
        roomCode={state.roomCode}
        isCreator={state.isCreator}
        onLeave={() => setState({ screen: 'lobby' })}
      />
    )
  }

  return (
    <Lobby
      onStartAI={difficulty => setState({ screen: 'ai', difficulty })}
      onStartOnline={(roomCode, isCreator) =>
        setState({ screen: 'online', roomCode, isCreator })
      }
    />
  )
}
