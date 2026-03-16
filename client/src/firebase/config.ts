import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

// These values come from environment variables injected at build time.
// For local dev: create client/.env.local with VITE_FIREBASE_* keys.
// For GitHub Pages: add them as GitHub Secrets (see README.md).
const firebaseConfig = {
  apiKey:      import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:  `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId:   import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId:       import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseApp = firebaseConfig.apiKey
  ? initializeApp(firebaseConfig)
  : null

export const db = firebaseApp ? getDatabase(firebaseApp) : null

export const firebaseConfigured = firebaseApp !== null
