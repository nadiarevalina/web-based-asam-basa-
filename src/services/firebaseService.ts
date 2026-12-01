import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  type Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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
  getDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore'
import type { UserAccount, UserRole, ExperimentItem } from '../types/auth'
import type { StudentActivityResult } from '../types/teacher'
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
    fullName: profile?.fullName || fbUser.displayName || (email ? email.split('@')[0] : 'Pengguna AsamBasa'),
    role,
    identifierNumber:
      profile?.identifierNumber ||
      (isTeacher ? 'NIP-GURU-OFFICIAL' : `NIS-${fbUser.uid.substring(0, 8).toUpperCase()}`),
    schoolClass: isTeacher ? undefined : (profile?.schoolClass || 'XI MIPA 1'),
    subject: isTeacher ? (profile?.subject || 'Kimia SMA') : undefined,
    avatarColor: isTeacher ? '#8b5cf6' : (profile?.avatarColor || '#0ea5e9'),
  }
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
  const assignedRole: UserRole = isTeacher ? 'guru' : 'siswa'

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, params.password)
    const fbUser = userCredential.user

    // Siapkan data profil pengguna
    const userProfileData = {
      uid: fbUser.uid,
      email: cleanEmail,
      fullName: params.fullName.trim(),
      role: assignedRole,
      identifierNumber:
        params.identifierNumber?.trim() ||
        (isTeacher ? 'NIP-GURU-OFFICIAL' : `NIS-${Date.now().toString().slice(-6)}`),
      schoolClass: isTeacher ? '' : (params.schoolClass?.trim() || 'XI MIPA 1'),
      subject: isTeacher ? 'Kimia SMA' : '',
      avatarColor: isTeacher ? '#8b5cf6' : '#0ea5e9',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    // Simpan ke Firestore users collection
    await setDoc(doc(db, 'users', fbUser.uid), userProfileData)

    const userAccount = mapFirebaseUserToUserAccount(fbUser, userProfileData)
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
    }
    return { success: false, error: userFriendlyMsg }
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

  try {
    const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password)
    const fbUser = userCredential.user

    // Ambil data profil dari Firestore
    let profileData: DocumentData | null = null
    try {
      const userDocRef = doc(db, 'users', fbUser.uid)
      const userDocSnap = await getDoc(userDocRef)
      if (userDocSnap.exists()) {
        profileData = userDocSnap.data()
      } else {
        // Jika dokumen belum ada (misal registrasi via console), buat otomatis
        const isTeacher = isTeacherEmail(cleanEmail)
        profileData = {
          uid: fbUser.uid,
          email: cleanEmail,
          fullName: fbUser.displayName || cleanEmail.split('@')[0],
          role: isTeacher ? 'guru' : 'siswa',
          identifierNumber: isTeacher ? 'NIP-GURU-OFFICIAL' : `NIS-${fbUser.uid.substring(0, 8)}`,
          schoolClass: isTeacher ? '' : 'XI MIPA 1',
          createdAt: serverTimestamp(),
        }
        await setDoc(userDocRef, profileData)
      }
    } catch (e) {
      console.warn('Gagal membaca profil dari Firestore, menggunakan fallback Auth:', e)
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

  try {
    const userCredential = await signInWithPopup(auth, provider)
    const fbUser = userCredential.user
    const cleanEmail = (fbUser.email || '').trim().toLowerCase()
    const isTeacher = isTeacherEmail(cleanEmail)

    let profileData: DocumentData | null = null
    let isNewUser = false

    try {
      const userDocRef = doc(db, 'users', fbUser.uid)
      const userDocSnap = await getDoc(userDocRef)
      if (userDocSnap.exists()) {
        profileData = userDocSnap.data()
      } else {
        isNewUser = true
        // Pengguna baru yang login via Google otomatis ditetapkan sebagai 'siswa',
        // kecuali emailnya terdaftar sebagai email Guru resmi.
        profileData = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          fullName: fbUser.displayName || (cleanEmail ? cleanEmail.split('@')[0] : 'Pengguna Google'),
          role: isTeacher ? 'guru' : 'siswa',
          identifierNumber: isTeacher
            ? 'NIP-GURU-OFFICIAL'
            : `NIS-${fbUser.uid.substring(0, 8).toUpperCase()}`,
          schoolClass: isTeacher ? '' : 'XI MIPA 1',
          subject: isTeacher ? 'Kimia SMA' : '',
          avatarColor: isTeacher ? '#8b5cf6' : '#0ea5e9',
          authProvider: 'google',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }
        await setDoc(userDocRef, profileData)
      }
    } catch (e) {
      console.warn('Gagal membaca atau membuat profil Firestore untuk login Google:', e)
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

export interface FirestoreClassroomData {
  success: boolean
  dataSiswa: StudentActivityResult[]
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
 * - Mengembalikan total murid, total nilai masuk, status koneksi, dan data mentah untuk debug.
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

  // 2. Ambil data dari koleksi 'users'
  // Aturan: Jika di Firestore field role-nya siswa, maka query-nya harus where("role", "==", "siswa").
  // Kalau field role-nya beda atau kosong, jangan pakai filter role dulu, tampilkan semua data.
  try {
    let usersDocs: any[] = []
    let queryWithRoleWorked = false

    try {
      const qRole = query(collection(db, 'users'), where('role', '==', 'siswa'))
      const roleSnap = await getDocs(qRole)
      connectionSuccess = true
      if (!roleSnap.empty) {
        queryWithRoleWorked = true
        roleSnap.forEach((d) => {
          usersDocs.push({ id: d.id, ...d.data() })
        })
      }
    } catch (err: unknown) {
      console.warn('Query where role==siswa kendala:', err)
      lastError = err instanceof Error ? err : new Error(String(err))
    }

    // Jika filter role kosong atau tidak menghasilkan data, ambil semua dokumen dari 'users'
    if (!queryWithRoleWorked || usersDocs.length === 0) {
      try {
        const allSnap = await getDocs(collection(db, 'users'))
        connectionSuccess = true
        allSnap.forEach((d) => {
          const val = d.data() as any
          // Hindari memasukkan akun guru sebagai data murid
          if (val.role !== 'guru') {
            usersDocs.push({ id: d.id, ...val })
          }
        })
      } catch (err: unknown) {
        console.warn('Query seluruh koleksi users kendala:', err)
        if (!lastError) lastError = err instanceof Error ? err : new Error(String(err))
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

    dataSiswa.push({
      id: act.id || `act_${Math.random().toString(36).substring(2, 9)}`,
      ownerId: act.ownerId || act.userId || act.uid || act.id,
      alias: act.alias || act.studentName || act.nama || act.fullName || 'Siswa',
      schoolClass: act.schoolClass || act.class || act.kelas || 'XI MIPA',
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
      status: act.status || (scoreVal !== null ? 'diterima_server' : 'sedang_dikerjakan'),
      storageStatus: 'SENT',
      startedAt: act.startedAt || act.completedAt || new Date().toISOString(),
      completedAt: act.completedAt || act.createdAt || new Date().toISOString(),
      serverReceivedAt:
        act.serverReceivedAt || act.syncedAt || act.completedAt || new Date().toISOString(),
      serverAckId: act.serverAckId || `SRV-ACK-${(act.id || '').substring(0, 6)}`,
      isSampleData: false,
      attemptNumber: act.attemptNumber || 1,
      isCompleted: act.isCompleted ?? (scoreVal !== null),
    })
  })

  // B. Masukkan data murid dari koleksi 'users', 'murid', 'students', dan 'data_siswa'
  const combinedUserEntries = [
    ...rawFirestoreData['users'],
    ...rawFirestoreData['murid'],
    ...rawFirestoreData['students'],
    ...rawFirestoreData['data_siswa'],
  ]

  const existingActivityOwnerIds = new Set(dataSiswa.map((item) => item.ownerId))
  const existingDocIds = new Set(dataSiswa.map((item) => item.id))

  combinedUserEntries.forEach((u: any) => {
    const uid = u.id || u.uid || u.email || u.nama || u.fullName
    const hasExistingActivity = existingActivityOwnerIds.has(uid) || existingDocIds.has(u.id)
    const hasDirectScore = u.nilai !== undefined || u.score !== undefined || u.skor !== undefined

    // Jika murid ini belum ada aktivitasnya atau memiliki field skor langsung pada dokumennya
    if ((!hasExistingActivity || hasDirectScore) && !existingDocIds.has(u.id)) {
      const scoreVal =
        u.nilai !== undefined
          ? u.nilai
          : u.score !== undefined
          ? u.score
          : u.skor !== undefined
          ? u.skor
          : null

      dataSiswa.push({
        id: u.id || `usr_${Math.random().toString(36).substring(2, 9)}`,
        ownerId: uid || u.id,
        alias:
          u.nama ||
          u.fullName ||
          u.name ||
          u.displayName ||
          u.username ||
          (u.email ? u.email.split('@')[0] : `Siswa ${(u.id || '').substring(0, 6)}`),
        schoolClass: u.kelas || u.schoolClass || u.class || 'XI MIPA',
        activityId: u.activityId || u.kegiatanId || 'kuis-m1-asam-basa',
        activityTitle:
          u.activityTitle || u.kegiatan || u.topik || 'Evaluasi Pembelajaran Asam Basa',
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
        durationSeconds: typeof u.durationSeconds === 'number' ? u.durationSeconds : 180,
        answers: u.jawaban || u.answers || {},
        status: u.status || (scoreVal !== null ? 'diterima_server' : 'sedang_dikerjakan'),
        storageStatus: 'SENT',
        startedAt: u.startedAt || u.completedAt || u.createdAt || new Date().toISOString(),
        completedAt: u.completedAt || u.tanggal || u.createdAt || new Date().toISOString(),
        serverReceivedAt:
          u.serverReceivedAt || u.syncedAt || u.createdAt || new Date().toISOString(),
        serverAckId: u.serverAckId || `SRV-ACK-${(u.id || '').substring(0, 6)}`,
        isSampleData: false,
        attemptNumber: u.attemptNumber || 1,
        isCompleted: u.isCompleted ?? (scoreVal !== null),
      })
      existingDocIds.add(u.id)
    }
  })

  // Hitung Total Murid di Firestore (ID murid unik)
  const uniqueStudentIds = new Set<string>()
  dataSiswa.forEach((item) => {
    if (item.ownerId) uniqueStudentIds.add(item.ownerId)
    else if (item.alias) uniqueStudentIds.add(item.alias)
  })
  combinedUserEntries.forEach((u: any) => {
    const uid = u.id || u.uid || u.email || u.nama || u.fullName
    if (uid) uniqueStudentIds.add(uid)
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
    rawFirestoreData,
    totalMurid,
    totalNilaiMasuk,
    connectionStatus,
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
 */
export function subscribeToAuthChanges(callback: (user: UserAccount | null) => void): () => void {
  const { isConfigured } = initFirebase()
  if (!isConfigured || !auth || !db) {
    callback(getCurrentUser())
    return () => { }
  }

  const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      try {
        const userDocRef = doc(db!, 'users', fbUser.uid)
        const snap = await getDoc(userDocRef)
        const account = mapFirebaseUserToUserAccount(fbUser, snap.exists() ? snap.data() : null)
        setCurrentUser(account)
        callback(account)
      } catch {
        const account = mapFirebaseUserToUserAccount(fbUser, null)
        setCurrentUser(account)
        callback(account)
      }
    } else {
      callback(null)
    }
  })

  return unsubscribe
}
