import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

/**
 * Konfigurasi Firebase resmi untuk AsamBasa Lab / Carbonova
 * Project ID: proyek-web-based-asam-ba-4a05b
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBEkjIM1HwoxD8p3asY7CMKRmVy4MQFbYo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "proyek-web-based-asam-ba-4a05b.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "proyek-web-based-asam-ba-4a05b",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "proyek-web-based-asam-ba-4a05b.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "387608506535",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:387608506535:web:b9108e6ffd01d8f85c2b82"
}

// Inisialisasi Firebase App (Singleton)
export const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app)
export const googleProvider: GoogleAuthProvider = new GoogleAuthProvider()

export default { firebaseConfig, app, auth, db, googleProvider }
