# Tic-Tac-Toe AI — Online

Play against an unbeatable AI or challenge a friend online in real time.
Deployed automatically to **GitHub Pages** on every push to `main`.

## Live Demo

> `https://<your-username>.github.io/Tic-Tac-Toe-AI-Strategy-Game/`

---

## Features

- **vs AI** — three difficulty levels (Easy / Medium / Hard)
  - Hard uses Minimax + Alpha-Beta Pruning — mathematically unbeatable
- **Online Multiplayer** — create a room, share a 6-character code with a friend
- **Quick Match** — auto-pair with a random opponent
- **Rematch** — both players can vote to play again without leaving the room
- Zero backend server — multiplayer runs through Firebase Realtime Database

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS |
| Multiplayer | Firebase Realtime Database |
| Deployment | GitHub Pages via GitHub Actions |

---

## Getting Started (local dev)

```bash
# 1. Install dependencies
cd client && npm install

# 2. Set up Firebase (optional — only needed for online multiplayer)
cp .env.example .env.local
# Edit .env.local with your Firebase values

# 3. Run dev server
npm run dev
# → http://localhost:5173
```

vs-AI mode works immediately without Firebase.

---

## Deploying to GitHub Pages

### Step 1 — Create a Firebase project (free)

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Add a **Web App** to the project
4. Enable **Realtime Database** → Start in test mode
5. Copy the four config values shown in the SDK setup screen

### Step 2 — Add GitHub Secrets

In your GitHub repo → **Settings → Secrets and variables → Actions**, add:

| Secret name | Value |
|---|---|
| `VITE_FIREBASE_API_KEY` | your `apiKey` |
| `VITE_FIREBASE_PROJECT_ID` | your `projectId` |
| `VITE_FIREBASE_DATABASE_URL` | your `databaseURL` |
| `VITE_FIREBASE_APP_ID` | your `appId` |

### Step 3 — Enable GitHub Pages

In repo **Settings → Pages**:
- Source: **Deploy from a branch**
- Branch: **`gh-pages`** / `/ (root)`

### Step 4 — Push to main

```bash
git push origin main
```

The **Actions** tab shows the build + deploy. In ~1 minute the game is live at:
```
https://<your-username>.github.io/Tic-Tac-Toe-AI-Strategy-Game/
```

---

## Project Structure

```
├── client/                    ← React + Vite app
│   ├── src/
│   │   ├── engine/            ← TicTacToe.ts, Bot.ts (minimax AI)
│   │   ├── firebase/          ← config.ts, rooms.ts
│   │   ├── components/        ← Board, Cell, Lobby, GameRoom, StatusBar
│   │   ├── hooks/             ← useGameRoom (Firebase listener)
│   │   └── App.tsx
│   └── .env.example
├── .github/workflows/
│   └── deploy.yml             ← auto-deploy on push to main
├── firebase.json              ← Realtime Database rules
└── index.html                 ← standalone vanilla JS demo (original)
```

---

## AI Algorithm

The Hard AI uses **Minimax with Alpha-Beta Pruning**, a direct TypeScript port of the original Java (`src/TicTacToe/Bot.java`).

- **Win score:** `10 − depth` (rewards faster wins)
- **Loss score:** `−10 + depth` (penalizes quick losses less)
- **Draw:** `0`
- Alpha-beta pruning eliminates branches that cannot improve the result
- Proven never to lose — against perfect play it always draws
