export interface FirebaseConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket: string
  messagingSenderId: string
  appId: string
}

const STORAGE_KEY_FIREBASE_CONFIG = 'asambasa_firebase_custom_config'

/**
 * Daftar email resmi yang secara otomatis memperoleh hak akses sebagai Guru.
 * Akun baru lainnya otomatis ditetapkan sebagai Siswa.
 */
export const OFFICIAL_TEACHER_EMAILS: string[] = [
  'nadia.revalina.2403316.@students.um.ac.id',
  'nadia.revalina.2403316@students.um.ac.id',
]

/**
 * Memeriksa apakah suatu alamat email berhak mendapatkan peran Guru
 */
export function isTeacherEmail(email?: string | null): boolean {
  if (!email) return false
  const cleanEmail = email.trim().toLowerCase()
  
  // Periksa terhadap daftar email guru resmi
  const isOfficial = OFFICIAL_TEACHER_EMAILS.some(
    (official) => official.trim().toLowerCase() === cleanEmail
  )
  if (isOfficial) return true

  // Periksa terhadap variabel lingkungan VITE_TEACHER_EMAIL jika ada
  const env = (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}) as Record<string, string | undefined>
  const envTeacher = (env.VITE_TEACHER_EMAIL || '').trim().toLowerCase()
  if (envTeacher && cleanEmail === envTeacher) {
    return true
  }

  return false
}

/**
 * Membersihkan nilai konfigurasi dari spasi berlebih dan tanda kutip yang tidak sengaja terbawa dari .env
 */
function sanitizeConfigValue(val?: string): string {
  if (!val) return ''
  return val.trim().replace(/^["']+|["']+$/g, '').trim()
}

/**
 * Konfigurasi bawaan project Firebase resmi AsamBasa Lab (proyek-web-based-asam-ba-4a05b)
 * Digunakan sebagai fallback jika environment variables Vite belum diset di host deploy.
 */
const DEFAULT_PROJECT_FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: 'AIzaSyBEkjIM1HwoxD8p3asY7CMKRmVy4MQFbYo',
  authDomain: 'proyek-web-based-asam-ba-4a05b.firebaseapp.com',
  projectId: 'proyek-web-based-asam-ba-4a05b',
  storageBucket: 'proyek-web-based-asam-ba-4a05b.firebasestorage.app',
  messagingSenderId: '387608506535',
  appId: '1:387608506535:web:b9108e6ffd01d8f85c2b82',
}

/**
 * Mengambil konfigurasi Firebase dari environment variables atau LocalStorage
 */
export function getFirebaseConfig(): FirebaseConfig {
  // Cek apakah ada konfigurasi tersimpan di LocalStorage (bila diinput lewat UI Portal)
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_FIREBASE_CONFIG)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FirebaseConfig>
        const apiKey = sanitizeConfigValue(parsed.apiKey)
        const projectId = sanitizeConfigValue(parsed.projectId)
        if (apiKey && projectId) {
          return {
            apiKey,
            authDomain: sanitizeConfigValue(parsed.authDomain) || DEFAULT_PROJECT_FIREBASE_CONFIG.authDomain,
            projectId,
            storageBucket: sanitizeConfigValue(parsed.storageBucket) || DEFAULT_PROJECT_FIREBASE_CONFIG.storageBucket,
            messagingSenderId: sanitizeConfigValue(parsed.messagingSenderId) || DEFAULT_PROJECT_FIREBASE_CONFIG.messagingSenderId,
            appId: sanitizeConfigValue(parsed.appId) || DEFAULT_PROJECT_FIREBASE_CONFIG.appId,
          }
        }
      }
    } catch {
      // Abaikan error parse
    }
  }

  // Gunakan variabel lingkungan (Vite env) dengan fallback ke konfigurasi project resmi
  const env = (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {}) as Record<string, string | undefined>
  return {
    apiKey: sanitizeConfigValue(env.VITE_FIREBASE_API_KEY) || DEFAULT_PROJECT_FIREBASE_CONFIG.apiKey,
    authDomain: sanitizeConfigValue(env.VITE_FIREBASE_AUTH_DOMAIN) || DEFAULT_PROJECT_FIREBASE_CONFIG.authDomain,
    projectId: sanitizeConfigValue(env.VITE_FIREBASE_PROJECT_ID) || DEFAULT_PROJECT_FIREBASE_CONFIG.projectId,
    storageBucket: sanitizeConfigValue(env.VITE_FIREBASE_STORAGE_BUCKET) || DEFAULT_PROJECT_FIREBASE_CONFIG.storageBucket,
    messagingSenderId: sanitizeConfigValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID) || DEFAULT_PROJECT_FIREBASE_CONFIG.messagingSenderId,
    appId: sanitizeConfigValue(env.VITE_FIREBASE_APP_ID) || DEFAULT_PROJECT_FIREBASE_CONFIG.appId,
  }
}

/**
 * Menyimpan konfigurasi Firebase ke LocalStorage secara langsung dari antarmuka pengguna
 */
export function saveFirebaseConfig(config: FirebaseConfig): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY_FIREBASE_CONFIG, JSON.stringify(config))
  } catch (err) {
    console.error('Gagal menyimpan konfigurasi Firebase ke LocalStorage:', err)
  }
}

/**
 * Menghapus konfigurasi custom LocalStorage agar kembali menggunakan nilai environment (.env)
 */
export function clearCustomFirebaseConfig(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(STORAGE_KEY_FIREBASE_CONFIG)
  } catch (err) {
    console.error('Gagal menghapus konfigurasi Firebase:', err)
  }
}

/**
 * Memeriksa apakah konfigurasi Firebase telah lengkap diisi
 */
export function isFirebaseConfigured(config: FirebaseConfig = getFirebaseConfig()): boolean {
  return Boolean(
    config.apiKey &&
    config.apiKey.trim() !== '' &&
    config.projectId &&
    config.projectId.trim() !== '' &&
    !config.apiKey.includes('YOUR_') &&
    !config.projectId.includes('YOUR_')
  )
}
