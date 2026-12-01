import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  type Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
  sendPasswordResetEmail,
} from 'firebase/auth'
import {
  getFirestore,
  type Firestore,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore'
import type { UserAccount, UserRole, ExperimentItem } from '../types/auth'
import type { LoggedInStudentInfo, StudentActivityResult } from '../types/teacher'
import {
  getFirebaseConfig,
  isFirebaseConfigured,
  isTeacherEmail,
} from './firebaseConfig'
import { setCurrentUser, getCurrentUser } from './authStorage'

let app: FirebaseApp | null = null
let auth: Auth | null = null
let db: Firestore | null = null

/**
 * Inisialisasi Firebase App, Auth, dan Firestore secara aman
 */
export function initFirebase(): {
  isConfigured: boolean
  app: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
} {
  const config = getFirebaseConfig()
  const configured = isFirebaseConfigured(config)

  if (!configured) {
    return { isConfigured: false, app: null, auth: null, db: null }
  }

  try {
    if (getApps().length === 0) {
      app = initializeApp(config)
    } else {
      app = getApp()
    }
    auth = getAuth(app)
    db = getFirestore(app)
    return { isConfigured: true, app, auth, db }
  } catch (err) {
    console.warn('Inisialisasi Firebase mengalami kendala:', err)
    return { isConfigured: false, app: null, auth: null, db: null }
  }
}

/**
 * Memaksa re-inisialisasi Firebase saat pengguna memperbarui config di runtime
 */
export function reinitFirebase(): boolean {
  app = null
  auth = null
  db = null
  const { isConfigured } = initFirebase()
  return isConfigured
}

let isAuthOperationInProgress = false
const syncedAuthSessionUids = new Set<string>()

/**
 * Mengonversi FirebaseUser + Profile Firestore menjadi UserAccount standar AsamBasa Lab
 */
export function mapFirebaseUserToUserAccount(
  fbUser: FirebaseUser,
  profile?: DocumentData | null
): UserAccount {
  const email = fbUser.email || ''
  const isTeacher = isTeacherEmail(email)
  const role: UserRole = isTeacher ? 'guru' : (profile?.role === 'guru' ? 'guru' : 'siswa')

  return {
    id: fbUser.uid,
    username: email ? email.split('@')[0] : fbUser.uid.substring(0, 8),
    fullName:
      profile?.namaAkun ||
      profile?.displayName ||
      profile?.fullName ||
      fbUser.displayName ||
      (email ? email.split('@')[0] : 'Pengguna AsamBasa'),
    role,
    identifierNumber:
      profile?.NIS ||
      profile?.identifierNumber ||
      (isTeacher ? 'NIP-GURU-OFFICIAL' : `NIS-${fbUser.uid.substring(0, 8).toUpperCase()}`),
    schoolClass: isTeacher ? undefined : (profile?.kelas || profile?.schoolClass || 'XI MIPA 1'),
    subject: isTeacher ? (profile?.subject || 'Kimia SMA') : undefined,
    avatarColor: isTeacher ? '#8b5cf6' : (profile?.avatarColor || '#0ea5e9'),
  }
}

/**
 * Membuat atau memperbarui dokumen pengguna di collection 'users' dengan Document ID = UID Firebase Auth.
 * - Jika dokumen belum ada: membuat dokumen lengkap (uid, email, namaAkun/displayName, role, kelas, NIS, waktuLoginTerakhir, status).
 * - Jika dokumen sudah ada: TIDAK membuat dokumen baru, hanya memperbarui field waktuLoginTerakhir dan status.
 */
async function syncUserDocToFirestore(params: {
  firestore: Firestore
  fbUser: FirebaseUser
  overrideProfile?: {
    fullName?: string
    schoolClass?: string
    identifierNumber?: string
  }
  authProvider?: 'password' | 'google' | 'firebase-auth'
}): Promise<{ profileData: DocumentData; isNewUser: boolean }> {
  const { firestore, fbUser, overrideProfile, authProvider = 'firebase-auth' } = params
  const cleanEmail = (fbUser.email || '').trim()
  const isTeacher = isTeacherEmail(cleanEmail)
  const assignedRole: UserRole = isTeacher ? 'guru' : 'siswa'

  const userDocRef = doc(firestore, 'users', fbUser.uid)
  const userDocSnap = await getDoc(userDocRef)

  if (userDocSnap.exists()) {
    const existingData = userDocSnap.data()
    const effectiveRole: UserRole = isTeacher
      ? 'guru'
      : (existingData.role === 'guru' ? 'guru' : 'siswa')
    const nextStatus = effectiveRole === 'guru' ? (existingData.status || 'aktif') : 'diterima'

    // Login ulang: hanya perbarui waktuLoginTerakhir dan status (serta role jika belum terset)
    const updatePayload: Record<string, unknown> = {
      waktuLoginTerakhir: serverTimestamp(),
      status: nextStatus,
    }
    if (!existingData.role) {
      updatePayload.role = assignedRole
    }

    await updateDoc(userDocRef, updatePayload)
    syncedAuthSessionUids.add(fbUser.uid)

    return {
      profileData: {
        ...existingData,
        role: existingData.role || assignedRole,
        status: nextStatus,
      },
      isNewUser: false,
    }
  }

  const defaultName = cleanEmail ? cleanEmail.split('@')[0] : `Siswa-${fbUser.uid.substring(0, 6)}`
  const resolvedName = overrideProfile?.fullName?.trim() || fbUser.displayName?.trim() || defaultName
  const resolvedClass = isTeacher ? '' : (overrideProfile?.schoolClass?.trim() || 'XI MIPA 1')
  const resolvedNis = isTeacher
    ? 'NIP-GURU-OFFICIAL'
    : (overrideProfile?.identifierNumber?.trim() || `NIS-${fbUser.uid.substring(0, 8).toUpperCase()}`)

  const newProfileData: Record<string, unknown> = {
    uid: fbUser.uid,
    email: cleanEmail,
    namaAkun: resolvedName,
    displayName: resolvedName,
    fullName: resolvedName,
    role: assignedRole,
    kelas: resolvedClass,
    schoolClass: resolvedClass,
    NIS: resolvedNis,
    identifierNumber: resolvedNis,
    subject: isTeacher ? 'Kimia SMA' : '',
    avatarColor: isTeacher ? '#8b5cf6' : '#0ea5e9',
    authProvider,
    waktuLoginTerakhir: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    status: isTeacher ? 'aktif' : 'diterima',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(userDocRef, newProfileData)
  syncedAuthSessionUids.add(fbUser.uid)

  return {
    profileData: newProfileData,
    isNewUser: true,
  }
}

function isFirestorePermissionError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : ''
  const msg = err instanceof Error ? err.message : String(err)
  return code === 'permission-denied' || msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')
}

/**
 * Mendaftarkan akun baru ke Firebase Authentication dan menyimpan profil di Cloud Firestore.
 * ATURAN PERAN UTAMA:
 * - Email nadia.revalina.2403316.@students.um.ac.id OTOMATIS ditetapkan sebagai 'guru'.
 * - Seluruh akun baru lainnya OTOMATIS ditetapkan sebagai 'siswa'.
 */
export async function registerWithFirebase(params: {
  email: string
  password: string
  fullName: string
  schoolClass?: string
  identifierNumber?: string
}): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth || !db) {
    return {
      success: false,
      error: 'Firebase belum terkonfigurasi. Pastikan apiKey, projectId, dan kredensial lain sudah diisi.',
    }
  }

  const cleanEmail = params.email.trim()
  const isTeacher = isTeacherEmail(cleanEmail)
  const cleanFullName = params.fullName.trim()

  isAuthOperationInProgress = true
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, params.password)
    const fbUser = userCredential.user

    if (cleanFullName) {
      try {
        await updateProfile(fbUser, { displayName: cleanFullName })
      } catch {
        // Non-fatal jika gagal memperbarui displayName di Auth
      }
    }

    const { profileData } = await syncUserDocToFirestore({
      firestore: db,
      fbUser,
      overrideProfile: {
        fullName: cleanFullName,
        schoolClass: isTeacher ? '' : params.schoolClass,
        identifierNumber: params.identifierNumber,
      },
      authProvider: 'password',
    })

    const userAccount = mapFirebaseUserToUserAccount(fbUser, profileData)
    setCurrentUser(userAccount)

    return {
      success: true,
      user: userAccount,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    let userFriendlyMsg = errorMsg
    if (errorMsg.includes('auth/email-already-in-use')) {
      userFriendlyMsg = 'Email ini sudah terdaftar. Silakan gunakan menu Masuk.'
    } else if (errorMsg.includes('auth/weak-password')) {
      userFriendlyMsg = 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
    } else if (errorMsg.includes('auth/invalid-email')) {
      userFriendlyMsg = 'Format alamat email tidak valid.'
    } else if (isFirestorePermissionError(err)) {
      userFriendlyMsg =
        'Akun berhasil dibuat, namun gagal menyimpan profil ke Cloud Firestore (permission-denied). Periksa Firestore Security Rules untuk collection users.'
    }
    return { success: false, error: userFriendlyMsg }
  } finally {
    isAuthOperationInProgress = false
  }
}

/**
 * Masuk menggunakan akun Firebase Authentication
 */
export async function loginWithFirebase(
  email: string,
  password: string
): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth || !db) {
    return {
      success: false,
      error: 'Firebase belum terkonfigurasi. Silakan isi konfigurasi API Key terlebih dahulu.',
    }
  }

  const cleanEmail = email.trim()

  isAuthOperationInProgress = true
  try {
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password)
    const fbUser = userCredential.user

    let profileData: DocumentData | null = null
    try {
      const synced = await syncUserDocToFirestore({
        firestore: db,
        fbUser,
        authProvider: 'password',
      })
      profileData = synced.profileData
    } catch (e) {
      console.error('Gagal mencatat/memperbarui profil siswa di Cloud Firestore saat login:', e)
      if (isFirestorePermissionError(e)) {
        return {
          success: false,
          error:
            'Login Firebase Auth berhasil, namun penyimpanan ke Cloud Firestore ditolak (permission-denied). Pastikan Firestore Rules mengizinkan siswa menulis ke collection users.',
        }
      }
    }

    const userAccount = mapFirebaseUserToUserAccount(fbUser, profileData)
    setCurrentUser(userAccount)

    return { success: true, user: userAccount }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    let userFriendlyMsg = errorMsg
    if (errorMsg.includes('auth/user-not-found') || errorMsg.includes('auth/invalid-credential')) {
      userFriendlyMsg = 'Email atau kata sandi tidak cocok. Silakan periksa kembali.'
    } else if (errorMsg.includes('auth/wrong-password')) {
      userFriendlyMsg = 'Kata sandi tidak sesuai.'
    } else if (errorMsg.includes('auth/invalid-email')) {
      userFriendlyMsg = 'Format alamat email tidak valid.'
    }
    return { success: false, error: userFriendlyMsg }
  } finally {
    isAuthOperationInProgress = false
  }
}

/**
 * Masuk menggunakan akun Google (Sign in with Google) melalui Firebase Authentication
 */
export async function loginWithGoogleFirebase(): Promise<{
  success: boolean
  user?: UserAccount
  isNewUser?: boolean
  error?: string
}> {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth || !db) {
    return {
      success: false,
      error: 'Layanan autentikasi Firebase belum terkonfigurasi. Silakan periksa pengaturan Firebase.',
    }
  }

  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({
    prompt: 'select_account',
  })

  isAuthOperationInProgress = true
  try {
    const userCredential = await signInWithPopup(auth, provider)
    const fbUser = userCredential.user

    let profileData: DocumentData | null = null
    let isNewUser = false

    try {
      const synced = await syncUserDocToFirestore({
        firestore: db,
        fbUser,
        authProvider: 'google',
      })
      profileData = synced.profileData
      isNewUser = synced.isNewUser
    } catch (e) {
      console.error('Gagal membaca atau menyimpan profil Firestore untuk login Google:', e)
      if (isFirestorePermissionError(e)) {
        return {
          success: false,
          error:
            'Login Google berhasil, namun penyimpanan ke Cloud Firestore ditolak (permission-denied). Pastikan Firestore Rules mengizinkan siswa menulis ke collection users.',
        }
      }
    }

    const userAccount = mapFirebaseUserToUserAccount(fbUser, profileData)
    setCurrentUser(userAccount)

    return {
      success: true,
      user: userAccount,
      isNewUser,
    }
  } catch (err: unknown) {
    const errorCode =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : ''
    const errorMsg = err instanceof Error ? err.message : String(err)

    if (
      errorCode === 'auth/popup-closed-by-user' ||
      errorCode === 'auth/cancelled-popup-request' ||
      errorMsg.includes('popup-closed-by-user') ||
      errorMsg.includes('cancelled-popup-request')
    ) {
      return {
        success: false,
        error: 'Proses masuk dengan Google dibatalkan. Silakan coba lagi jika ingin melanjutkan.',
      }
    }

    if (
      errorCode === 'auth/popup-blocked' ||
      errorMsg.includes('popup-blocked')
    ) {
      return {
        success: false,
        error: 'Pop-up login Google diblokir oleh browser. Harap izinkan pop-up untuk situs ini.',
      }
    }

    if (
      errorCode === 'auth/account-exists-with-different-credential' ||
      errorMsg.includes('account-exists-with-different-credential')
    ) {
      return {
        success: false,
        error: 'Email Google ini sudah terdaftar dengan metode Email & Password. Silakan masuk menggunakan kata sandi Anda.',
      }
    }

    if (
      errorCode === 'auth/operation-not-allowed' ||
      errorMsg.includes('operation-not-allowed')
    ) {
      return {
        success: false,
        error: 'Login dengan Google belum diaktifkan di Firebase Authentication (Sign-in Provider).',
      }
    }

    if (
      errorCode === 'auth/unauthorized-domain' ||
      errorMsg.includes('unauthorized-domain')
    ) {
      return {
        success: false,
        error: 'Domain situs ini belum terdaftar di Authorized Domains Firebase Authentication.',
      }
    }

    return {
      success: false,
      error: 'Gagal masuk dengan akun Google. Silakan periksa koneksi internet dan coba lagi.',
    }
  } finally {
    isAuthOperationInProgress = false
  }
}

/**
 * Keluar dari Firebase Authentication
 */
export async function logoutFromFirebase(): Promise<void> {
  const { isConfigured } = initFirebase()
  if (isConfigured && auth) {
    try {
      await fbSignOut(auth)
    } catch (err) {
      console.warn('Gagal sign out dari Firebase:', err)
    }
  }
  syncedAuthSessionUids.clear()
  setCurrentUser(null)
}

/**
 * Mengirimkan tautan reset kata sandi (Password Reset) ke email pengguna via Firebase Authentication
 */
export async function sendPasswordResetWithFirebase(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth) {
    return {
      success: false,
      error: 'Layanan Firebase belum terkonfigurasi. Pastikan API Key dan Project ID sudah diatur.',
    }
  }

  const cleanEmail = email.trim()
  if (!cleanEmail) {
    return {
      success: false,
      error: 'Alamat email wajib diisi.',
    }
  }

  // Validasi format email dasar
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(cleanEmail)) {
    return {
      success: false,
      error: 'Format alamat email tidak valid.',
    }
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail)
    return { success: true }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.warn('sendPasswordResetEmail warning:', err)

    // Sesuai standar keamanan & instruksi: email enumeration protection
    // Jangan ungkap apakah suatu email terdaftar atau tidak ke pengguna jika Firebase mengembalikan auth/user-not-found
    if (errorMsg.includes('auth/user-not-found')) {
      return { success: true }
    } else if (errorMsg.includes('auth/invalid-email')) {
      return {
        success: false,
        error: 'Format alamat email tidak valid.',
      }
    } else if (errorMsg.includes('auth/too-many-requests')) {
      return {
        success: false,
        error: 'Terlalu banyak permintaan reset kata sandi. Silakan tunggu beberapa saat.',
      }
    } else if (errorMsg.includes('auth/network-request-failed')) {
      return {
        success: false,
        error: 'Koneksi jaringan gagal. Periksa koneksi internet Anda dan coba lagi.',
      }
    }

    return {
      success: false,
      error: 'Terjadi kendala saat mengirim email reset password. Silakan coba lagi nanti.',
    }
  }
}

// Alias agar kompatibel
export const resetPasswordWithFirebase = sendPasswordResetWithFirebase

/**
 * Menyimpan hasil aktivitas siswa (kuis atau lab) ke Cloud Firestore secara idempoten
 * Menggunakan document ID stabil berbasis attemptId atau ID aktivitas unik (activity.id)
 * sehingga proses coba ulang (retry) tidak pernah menduplikasi dokumen di server.
 */
export async function saveActivityToFirestore(
  activity: StudentActivityResult | ExperimentItem
): Promise<{ success: boolean; firestoreId?: string; error?: string }> {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !db) {
    return { success: false, error: 'Cloud Firestore tidak aktif atau belum terkonfigurasi.' }
  }

  // Cek konektivitas jaringan perangkat
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { success: false, error: 'Koneksi internet terputus (offline).' }
  }

  try {
    const docId = activity.id
    if (!docId) {
      return { success: false, error: 'ID aktivitas tidak valid atau kosong.' }
    }

    // Dokumen unik diidentifikasi oleh ID percobaan / attemptId
    const docRef = doc(db, 'student_activities', docId)

    // Bersihkan nilai undefined agar Firestore SDK tidak memicu error skema
    const cleanPayload = JSON.parse(JSON.stringify(activity))

    await setDoc(
      docRef,
      {
        ...cleanPayload,
        syncedAt: serverTimestamp(),
        isSampleData: false,
      },
      { merge: true }
    )

    return { success: true, firestoreId: docId }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('Gagal menyimpan aktivitas ke Firestore:', errorMsg)
    return { success: false, error: errorMsg }
  }
}

const STORAGE_KEY_ACCEPTED_STUDENT_UIDS = 'asambasa_teacher_accepted_uids'

function getLocallyAcceptedUids(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_ACCEPTED_STUDENT_UIDS)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set()
  } catch {
    return new Set()
  }
}

function saveLocallyAcceptedUids(uids: string[]): void {
  if (typeof window === 'undefined') return
  try {
    const existing = getLocallyAcceptedUids()
    uids.forEach((id) => existing.add(id))
    window.localStorage.setItem(STORAGE_KEY_ACCEPTED_STUDENT_UIDS, JSON.stringify(Array.from(existing)))
  } catch {
    // Abaikan error penyimpanan lokal
  }
}

function normalizeFirestoreTimestamp(val: any): string {
  if (!val) return new Date().toISOString()
  if (typeof val === 'string') {
    const parsed = Date.parse(val)
    return isNaN(parsed) ? new Date().toISOString() : val
  }
  if (typeof val === 'number') {
    return new Date(val).toISOString()
  }
  if (typeof val === 'object') {
    if (typeof val.toDate === 'function') {
      return val.toDate().toISOString()
    }
    if (typeof val.seconds === 'number') {
      return new Date(val.seconds * 1000).toISOString()
    }
  }
  return new Date().toISOString()
}

export interface FirestoreClassroomData {
  success: boolean
  dataSiswa: StudentActivityResult[]
  loggedInStudents: LoggedInStudentInfo[]
  rawFirestoreData: Record<string, any[]>
  totalMurid: number
  totalNilaiMasuk: number
  connectionStatus: {
    connected: boolean
    message: string
    errorDetail?: string
    timestamp: string
  }
}

/**
 * Mengambil data hasil belajar siswa secara komprehensif dari Cloud Firestore.
 * Memeriksa seluruh variasi koleksi: 'users', 'murid', 'students', 'student_activities', dan 'data_siswa'.
 * Sesuai instruksi:
 * - Query role: Cek role == 'siswa', jika kosong atau berbeda, ambil semua data tanpa filter role.
 * - Membaca data 100% dari Firestore untuk seluruh murid (bukan 1 murid).
 * - Siswa yang sudah login dengan Firebase Auth otomatis dihitung sebagai "Siswa Diterima Server".
 * - Mengembalikan daftar loggedInStudents, total murid, total nilai masuk, status koneksi, dan data mentah untuk debug.
 * - Mencetak console.log("DATA SISWA DARI FIREBASE:", dataSiswa).
 */
export async function fetchClassroomDataFromFirestore(): Promise<FirestoreClassroomData> {
  const { isConfigured, db } = initFirebase()
  const rawFirestoreData: Record<string, any[]> = {
    student_activities: [],
    users: [],
    murid: [],
    students: [],
    data_siswa: [],
  }

  if (!isConfigured || !db) {
    const errorMsg = 'Cloud Firestore tidak aktif atau konfigurasi Firebase belum lengkap di .env.'
    console.warn(errorMsg)
    return {
      success: false,
      dataSiswa: [],
      loggedInStudents: [],
      rawFirestoreData,
      totalMurid: 0,
      totalNilaiMasuk: 0,
      connectionStatus: {
        connected: false,
        message: 'Koneksi Gagal: Konfigurasi Firebase belum lengkap.',
        errorDetail: errorMsg,
        timestamp: new Date().toISOString(),
      },
    }
  }

  const localAcceptedSet = getLocallyAcceptedUids()
  let connectionSuccess = false
  let lastError: Error | null = null

  // 1. Ambil data dari koleksi 'student_activities' (tanpa filter/orderBy wajib agar tidak gagal index)
  try {
    const actSnap = await getDocs(collection(db, 'student_activities'))
    connectionSuccess = true
    const actList: any[] = []
    actSnap.forEach((d) => {
      actList.push({ id: d.id, ...d.data() })
    })
    rawFirestoreData['student_activities'] = actList
  } catch (err: unknown) {
    const errorObj = err instanceof Error ? err : new Error(String(err))
    console.warn('Kendala pembacaan koleksi student_activities:', errorObj.message)
    lastError = errorObj
  }

  // 2. Ambil data dari koleksi 'users' dengan filter role == 'siswa'
  try {
    const usersDocs: any[] = []
    let roleQuerySucceeded = false

    try {
      const qRole = query(collection(db, 'users'), where('role', '==', 'siswa'))
      const roleSnap = await getDocs(qRole)
      connectionSuccess = true
      roleQuerySucceeded = true
      roleSnap.forEach((d) => {
        const val = d.data() as any
        if (!isTeacherEmail(val.email)) {
          usersDocs.push({ id: d.id, ...val })
        }
      })
    } catch (err: unknown) {
      console.warn('Query where role==siswa kendala:', err)
      lastError = err instanceof Error ? err : new Error(String(err))
    }

    // Fallback hanya jika query role==siswa gagal atau belum ada dokumen berfield role='siswa' (data lama)
    if (!roleQuerySucceeded || usersDocs.length === 0) {
      try {
        const allSnap = await getDocs(collection(db, 'users'))
        connectionSuccess = true
        allSnap.forEach((d) => {
          const val = d.data() as any
          const isStudentDoc = val.role === 'siswa' || (!val.role && !isTeacherEmail(val.email))
          if (isStudentDoc && !usersDocs.some((existing) => existing.id === d.id)) {
            usersDocs.push({ id: d.id, ...val })
          }
        })
      } catch (err: unknown) {
        console.warn('Query seluruh koleksi users kendala:', err)
        if (!roleQuerySucceeded && !lastError) {
          lastError = err instanceof Error ? err : new Error(String(err))
        }
      }
    }

    rawFirestoreData['users'] = usersDocs
  } catch (err: unknown) {
    console.warn('Kendala koleksi users:', err)
  }

  // 3. Ambil data dari koleksi 'murid' (jika digunakan oleh project)
  try {
    const muridSnap = await getDocs(collection(db, 'murid'))
    connectionSuccess = true
    const muridList: any[] = []
    muridSnap.forEach((d) => {
      muridList.push({ id: d.id, ...d.data() })
    })
    rawFirestoreData['murid'] = muridList
  } catch {
    // Koleksi murid opsional
  }

  // 4. Ambil data dari koleksi 'students' (jika digunakan oleh project)
  try {
    const studentsSnap = await getDocs(collection(db, 'students'))
    connectionSuccess = true
    const studentsList: any[] = []
    studentsSnap.forEach((d) => {
      studentsList.push({ id: d.id, ...d.data() })
    })
    rawFirestoreData['students'] = studentsList
  } catch {
    // Koleksi students opsional
  }

  // 5. Ambil data dari koleksi 'data_siswa' (jika ada)
  try {
    const dataSiswaSnap = await getDocs(collection(db, 'data_siswa'))
    connectionSuccess = true
    const dataSiswaList: any[] = []
    dataSiswaSnap.forEach((d) => {
      dataSiswaList.push({ id: d.id, ...d.data() })
    })
    rawFirestoreData['data_siswa'] = dataSiswaList
  } catch {
    // Koleksi data_siswa opsional
  }

  // Normalisasi seluruh dokumen Firestore menjadi objek StudentActivityResult standar
  const dataSiswa: StudentActivityResult[] = []

  // A. Masukkan dari student_activities
  rawFirestoreData['student_activities'].forEach((act: any) => {
    const scoreVal =
      act.score !== undefined
        ? act.score
        : act.nilai !== undefined
        ? act.nilai
        : act.skor !== undefined
        ? act.skor
        : null

    const completedIso = normalizeFirestoreTimestamp(act.completedAt || act.createdAt)
    const serverReceivedIso = normalizeFirestoreTimestamp(
      act.serverReceivedAt || act.syncedAt || act.completedAt || act.createdAt
    )

    dataSiswa.push({
      id: act.id || `act_${Math.random().toString(36).substring(2, 9)}`,
      ownerId: act.ownerId || act.userId || act.uid || act.id,
      alias: act.alias || act.studentName || act.nama || act.fullName || 'Siswa',
      email: act.email || undefined,
      schoolClass: act.schoolClass || act.class || act.kelas || 'XI MIPA 1',
      lastLoginAt: act.lastLoginAt ? normalizeFirestoreTimestamp(act.lastLoginAt) : completedIso,
      activityId: act.activityId || 'kuis-m1-asam-basa',
      activityTitle: act.activityTitle || act.title || 'Kuis Evaluasi Modul 1 Asam Basa',
      activityType: (act.activityType as any) || 'kuis_evaluasi',
      questionVersion: act.questionVersion || '2.0.0',
      score: typeof scoreVal === 'number' ? scoreVal : null,
      correctCount:
        typeof act.correctCount === 'number'
          ? act.correctCount
          : typeof scoreVal === 'number'
          ? Math.round(scoreVal / 10)
          : 0,
      wrongCount:
        typeof act.wrongCount === 'number'
          ? act.wrongCount
          : typeof scoreVal === 'number'
          ? 10 - Math.round(scoreVal / 10)
          : 0,
      totalQuestions: typeof act.totalQuestions === 'number' ? act.totalQuestions : 10,
      progressCount:
        typeof act.progressCount === 'number'
          ? act.progressCount
          : scoreVal !== null
          ? 10
          : 0,
      durationSeconds: typeof act.durationSeconds === 'number' ? act.durationSeconds : 180,
      answers: act.answers || {},
      status: act.status || 'diterima_server',
      storageStatus: 'SENT',
      startedAt: normalizeFirestoreTimestamp(act.startedAt || act.completedAt || act.createdAt),
      completedAt: completedIso,
      serverReceivedAt: serverReceivedIso,
      serverAckId: act.serverAckId || `SRV-ACK-${(act.id || '').substring(0, 6)}`,
      isSampleData: false,
      attemptNumber: act.attemptNumber || 1,
      isCompleted: act.isCompleted ?? (scoreVal !== null),
    })
  })

  // B. Masukkan data murid dari koleksi 'users', 'murid', 'students', dan 'data_siswa'
  const taggedUserEntries = [
    ...rawFirestoreData['users'].map((u: any) => ({ ...u, _sourceCol: 'users' })),
    ...rawFirestoreData['murid'].map((u: any) => ({ ...u, _sourceCol: 'murid' })),
    ...rawFirestoreData['students'].map((u: any) => ({ ...u, _sourceCol: 'students' })),
    ...rawFirestoreData['data_siswa'].map((u: any) => ({ ...u, _sourceCol: 'data_siswa' })),
  ]

  const existingActivityOwnerIds = new Set(dataSiswa.map((item) => item.ownerId))
  const existingDocIds = new Set(dataSiswa.map((item) => item.id))
  const loggedInStudentMap = new Map<string, LoggedInStudentInfo>()

  taggedUserEntries.forEach((u: any) => {
    if (u.role === 'guru' || isTeacherEmail(u.email)) return

    const uid = String(u.uid || u.id || u.email || u.namaAkun || u.nama || u.fullName || '')
    if (!uid) return

    const fullName =
      u.namaAkun ||
      u.displayName ||
      u.fullName ||
      u.nama ||
      u.name ||
      u.username ||
      (u.email ? String(u.email).split('@')[0] : `Siswa ${uid.substring(0, 6)}`)
    const email = u.email || '-'
    const schoolClass = u.kelas || u.schoolClass || u.class || 'XI MIPA 1'
    const identifierNumber = u.NIS || u.nis || u.identifierNumber || undefined
    const lastLoginIso = normalizeFirestoreTimestamp(
      u.waktuLoginTerakhir || u.lastLoginAt || u.updatedAt || u.createdAt || u.completedAt || u.tanggal
    )
    const createdIso = normalizeFirestoreTimestamp(u.createdAt || u.updatedAt || u.tanggal)
    const isAcceptedByTeacher = Boolean(
      u.acceptedByTeacher === true ||
        u.serverAcceptedAt ||
        u.status === 'diterima' ||
        u.status === 'diterima_server' ||
        u.status === 'dibaca_guru' ||
        localAcceptedSet.has(uid) ||
        (u.id && localAcceptedSet.has(String(u.id)))
    )

    if (!loggedInStudentMap.has(uid)) {
      loggedInStudentMap.set(uid, {
        uid,
        fullName,
        email,
        schoolClass,
        identifierNumber,
        authProvider: u.authProvider || 'firebase-auth',
        lastLoginAt: lastLoginIso,
        createdAt: createdIso,
        acceptedByTeacher: isAcceptedByTeacher,
        status: isAcceptedByTeacher ? 'diterima_server' : 'dalam_antrean',
        sourceCollection: u._sourceCol || 'users',
      })
    }

    const hasExistingActivity = existingActivityOwnerIds.has(uid) || existingDocIds.has(u.id)
    const hasDirectScore = u.nilai !== undefined || u.score !== undefined || u.skor !== undefined

    // Siswa yang sudah login dengan Firebase Auth langsung dihitung sebagai diterima_server di Panel Guru
    if ((!hasExistingActivity || hasDirectScore) && !existingDocIds.has(u.id)) {
      const scoreVal =
        u.nilai !== undefined
          ? u.nilai
          : u.score !== undefined
          ? u.score
          : u.skor !== undefined
          ? u.skor
          : null

      const normalizedActivityStatus =
        u.status === 'diterima' || u.status === 'diterima_server' || !u.status
          ? 'diterima_server'
          : u.status

      dataSiswa.push({
        id: u.id || `usr_${uid}`,
        ownerId: uid,
        alias: fullName,
        email: u.email || undefined,
        schoolClass,
        lastLoginAt: lastLoginIso,
        activityId: u.activityId || u.kegiatanId || 'firebase-auth-login',
        activityTitle:
          u.activityTitle ||
          u.kegiatan ||
          u.topik ||
          (scoreVal !== null ? 'Evaluasi Pembelajaran Asam Basa' : 'Sesi Login Siswa (Firebase Auth)'),
        activityType: (u.activityType as any) || 'kuis_evaluasi',
        questionVersion: u.questionVersion || '2.0.0',
        score: typeof scoreVal === 'number' ? scoreVal : null,
        correctCount:
          typeof u.correctCount === 'number'
            ? u.correctCount
            : typeof scoreVal === 'number'
            ? Math.round(scoreVal / 10)
            : 0,
        wrongCount:
          typeof u.wrongCount === 'number'
            ? u.wrongCount
            : typeof scoreVal === 'number'
            ? 10 - Math.round(scoreVal / 10)
            : 0,
        totalQuestions: typeof u.totalQuestions === 'number' ? u.totalQuestions : 10,
        progressCount:
          typeof u.progressCount === 'number'
            ? u.progressCount
            : scoreVal !== null
            ? 10
            : 0,
        durationSeconds: typeof u.durationSeconds === 'number' ? u.durationSeconds : 0,
        answers: u.jawaban || u.answers || {},
        status: normalizedActivityStatus,
        storageStatus: 'SENT',
        startedAt: createdIso,
        completedAt: lastLoginIso,
        serverReceivedAt: normalizeFirestoreTimestamp(
          u.serverReceivedAt || u.syncedAt || u.waktuLoginTerakhir || u.updatedAt || u.createdAt
        ),
        serverAckId: u.serverAckId || `AUTH-${uid.substring(0, 6).toUpperCase()}`,
        isSampleData: false,
        attemptNumber: u.attemptNumber || 1,
        isCompleted: u.isCompleted ?? (scoreVal !== null),
      })
      existingDocIds.add(u.id || `usr_${uid}`)
    }
  })

  // Pastikan pemilik aktivitas di student_activities yang belum ada di users juga tercatat di loggedInStudentMap
  dataSiswa.forEach((act) => {
    if (act.ownerId && !loggedInStudentMap.has(act.ownerId) && !isTeacherEmail(act.email)) {
      const isAccepted =
        Boolean(localAcceptedSet.has(act.ownerId)) || act.status === 'dibaca_guru' || act.status === 'diterima_server'
      loggedInStudentMap.set(act.ownerId, {
        uid: act.ownerId,
        fullName: act.alias || 'Siswa',
        email: act.email || '-',
        schoolClass: act.schoolClass || 'XI MIPA 1',
        authProvider: 'firebase-auth',
        lastLoginAt: act.lastLoginAt || act.completedAt || act.serverReceivedAt,
        createdAt: act.startedAt || act.completedAt,
        acceptedByTeacher: isAccepted,
        status: isAccepted ? 'diterima_server' : 'dalam_antrean',
        sourceCollection: 'student_activities',
      })
    }
  })

  const loggedInStudents = Array.from(loggedInStudentMap.values()).sort(
    (a, b) => new Date(b.lastLoginAt).getTime() - new Date(a.lastLoginAt).getTime()
  )

  // Hitung Total Murid di Firestore (ID murid unik)
  const uniqueStudentIds = new Set<string>()
  dataSiswa.forEach((item) => {
    if (item.ownerId) uniqueStudentIds.add(item.ownerId)
    else if (item.alias) uniqueStudentIds.add(item.alias)
  })
  loggedInStudents.forEach((st) => {
    if (st.uid) uniqueStudentIds.add(st.uid)
  })
  const totalMurid = uniqueStudentIds.size

  // Hitung Total Nilai Masuk
  const totalNilaiMasuk = dataSiswa.filter(
    (item) => item.score !== null && item.score !== undefined
  ).length

  // Urutkan data berdasarkan waktu terbaru
  dataSiswa.sort((a, b) => {
    const tA = new Date(a.completedAt || a.serverReceivedAt || 0).getTime()
    const tB = new Date(b.completedAt || b.serverReceivedAt || 0).getTime()
    return tB - tA
  })

  // Status Koneksi
  const totalDocsCount = Object.values(rawFirestoreData).reduce(
    (acc, list) => acc + list.length,
    0
  )
  const isConnected = connectionSuccess || totalDocsCount > 0

  const connectionStatus = {
    connected: isConnected,
    message: isConnected
      ? 'Terhubung ke Firebase'
      : lastError
      ? `Gagal terhubung ke Firebase: ${lastError.message}`
      : 'Koneksi ke Firebase gagal.',
    errorDetail: lastError ? `${lastError.name}: ${lastError.message}` : undefined,
    timestamp: new Date().toISOString(),
  }

  // CETAK CONSOLE LOG SESUAI INSTRUKSI WAJIB NOMOR 7
  console.log('DATA SISWA DARI FIREBASE:', dataSiswa)

  return {
    success: isConnected,
    dataSiswa,
    loggedInStudents,
    rawFirestoreData,
    totalMurid,
    totalNilaiMasuk,
    connectionStatus,
  }
}

/**
 * Memindahkan seluruh siswa yang sudah login ke daftar diterima server (aksi tombol "Terima Semua Siswa" di Panel Guru)
 */
export async function acceptAllStudentsInFirestore(
  students: LoggedInStudentInfo[]
): Promise<{ success: boolean; acceptedCount: number; error?: string }> {
  const uids = students.map((s) => s.uid).filter(Boolean)
  if (uids.length === 0) {
    return { success: true, acceptedCount: 0 }
  }

  // Simpan di cache lokal Panel Guru agar tetap bertahan walaupun rules cross-user Firestore ketat
  saveLocallyAcceptedUids(uids)

  const { isConfigured, db } = initFirebase()
  if (!isConfigured || !db) {
    return { success: true, acceptedCount: uids.length }
  }

  // Best-effort sinkronisasi status diterima ke Firestore
  await Promise.allSettled(
    students.map(async (st) => {
      try {
        if (st.sourceCollection === 'users' || !st.sourceCollection) {
          await setDoc(
            doc(db, 'users', st.uid),
            {
              status: 'diterima_server',
              acceptedByTeacher: true,
              serverAcceptedAt: serverTimestamp(),
            },
            { merge: true }
          )
        }
      } catch {
        // Abaikan jika Firestore security rules membatasi tulis lintas user; sudah tersimpan di cache guru
      }
    })
  )

  return { success: true, acceptedCount: uids.length }
}

/**
 * Listener real-time Firestore untuk Panel Guru agar angka siswa login & aktivitas diperbarui otomatis
 */
export function subscribeToTeacherFirestoreChanges(onChange: () => void): () => void {
  const { isConfigured, db } = initFirebase()
  if (!isConfigured || !db) {
    return () => {}
  }

  let initializedUsers = false
  let initializedActivities = false
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  const triggerUpdate = () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      onChange()
    }, 300)
  }

  const unsubUsers = onSnapshot(
    query(collection(db, 'users'), where('role', '==', 'siswa')),
    () => {
      if (!initializedUsers) {
        initializedUsers = true
        return
      }
      triggerUpdate()
    },
    () => {
      // Abaikan error listener jika rules belum aktif
    }
  )

  const unsubActivities = onSnapshot(
    collection(db, 'student_activities'),
    () => {
      if (!initializedActivities) {
        initializedActivities = true
        return
      }
      triggerUpdate()
    },
    () => {
      // Abaikan error listener jika rules belum aktif
    }
  )

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    unsubUsers()
    unsubActivities()
  }
}

/**
 * Mengambil daftar aktivitas siswa dari Cloud Firestore untuk Panel Guru
 */
export async function fetchActivitiesFromFirestore(): Promise<StudentActivityResult[]> {
  const result = await fetchClassroomDataFromFirestore()
  return result.dataSiswa
}

/**
 * Listener status autentikasi Firebase
 * Sekaligus memastikan siswa yang sudah login via Firebase Auth (sesi tersimpan di browser)
 * langsung tercatat/terperbarui dokumennya di collection 'users' Cloud Firestore.
 */
export function subscribeToAuthChanges(callback: (user: UserAccount | null) => void): () => void {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth || !db) {
    callback(getCurrentUser())
    return () => {}
  }

  const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      if (isAuthOperationInProgress) {
        return
      }

      try {
        let profileData: DocumentData | null = null
        if (!syncedAuthSessionUids.has(fbUser.uid)) {
          const providerId = fbUser.providerData?.[0]?.providerId
          const authProvider = providerId === 'google.com' ? 'google' : 'firebase-auth'
          const synced = await syncUserDocToFirestore({
            firestore: db!,
            fbUser,
            authProvider,
          })
          profileData = synced.profileData
        } else {
          const snap = await getDoc(doc(db!, 'users', fbUser.uid))
          profileData = snap.exists() ? snap.data() : null
        }

        const account = mapFirebaseUserToUserAccount(fbUser, profileData)
        setCurrentUser(account)
        callback(account)
      } catch (err) {
        console.warn('Sinkronisasi sesi Firebase Auth ke Firestore kendala:', err)
        const account = mapFirebaseUserToUserAccount(fbUser, null)
        setCurrentUser(account)
        callback(account)
      }
    } else {
      const existingLocal = getCurrentUser()
      // Pertahankan akun demo lokal (usr_*) agar tidak ter-logout oleh status Firebase Auth null
      if (existingLocal && existingLocal.id.startsWith('usr_')) {
        callback(existingLocal)
      } else {
        callback(null)
      }
    }
  })

  return unsubscribe
}
