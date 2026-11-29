import { useState, useEffect } from 'react'
import './OnboardingModal.css'

export interface OnboardingModalProps {
  isOpen: boolean
  isMandatory?: boolean
  onComplete: () => void
  onClose?: () => void
}

interface InquiryStageInfo {
  step: number
  name: string
  shortLabel: string
  syntaxLabel: string
  title: string
  icon: string
  themeClass: string
}

const INQUIRY_STAGES: InquiryStageInfo[] = [
  {
    step: 1,
    name: 'Orientasi',
    shortLabel: 'Orientasi',
    syntaxLabel: 'TAHAP 1. ORIENTASI (ENGAGE)',
    title: 'Mengenali Fenomena Asam dan Basa',
    icon: '🌟',
    themeClass: 'stage-warm-acid',
  },
  {
    step: 2,
    name: 'Merumuskan Masalah',
    shortLabel: 'Masalah',
    syntaxLabel: 'TAHAP 2. MERUMUSKAN MASALAH (QUESTIONING)',
    title: 'Menemukan dan Merumuskan Masalah',
    icon: '❓',
    themeClass: 'stage-orange-acid',
  },
  {
    step: 3,
    name: 'Merumuskan Hipotesis',
    shortLabel: 'Hipotesis',
    syntaxLabel: 'TAHAP 3. MERUMUSKAN HIPOTESIS (HYPOTHESIS FORMULATION)',
    title: 'Membuat Dugaan Sementara',
    icon: '💡',
    themeClass: 'stage-amber-acid',
  },
  {
    step: 4,
    name: 'Mengumpulkan Data',
    shortLabel: 'Lab Virtual',
    syntaxLabel: 'TAHAP 4. MENGUMPULKAN DATA (DATA COLLECTION / EXPLORE)',
    title: 'Melakukan Penyelidikan melalui Laboratorium Virtual',
    icon: '🧪',
    themeClass: 'stage-base-blue',
  },
  {
    step: 5,
    name: 'Menganalisis Data',
    shortLabel: 'Analisis',
    syntaxLabel: 'TAHAP 5. MENGANALISIS DATA DAN MENGUJI HIPOTESIS (DATA ANALYSIS / EXPLAIN)',
    title: 'Menganalisis Hasil Penyelidikan',
    icon: '📊',
    themeClass: 'stage-sky-blue',
  },
  {
    step: 6,
    name: 'Menarik Kesimpulan',
    shortLabel: 'Kesimpulan',
    syntaxLabel: 'TAHAP 6. MENARIK KESIMPULAN (CONCLUSION / ELABORATE)',
    title: 'Menyusun Kesimpulan dan Menerapkan Konsep',
    icon: '🎯',
    themeClass: 'stage-teal-blue',
  },
  {
    step: 7,
    name: 'Evaluasi',
    shortLabel: 'Evaluasi',
    syntaxLabel: 'TAHAP 7. EVALUASI (EVALUATE)',
    title: 'Mengukur Pemahaman melalui Kuis Mandiri',
    icon: '🏆',
    themeClass: 'stage-gold-yellow',
  },
]

export function OnboardingModal({
  isOpen,
  isMandatory = true,
  onComplete,
  onClose,
}: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState<number>(1)
  const [maxStepReached, setMaxStepReached] = useState<number>(1)
  const [readSteps, setReadSteps] = useState<Set<number>>(() => new Set<number>())
  const [agreementChecked, setAgreementChecked] = useState<boolean>(false)
  const [hypothesisText, setHypothesisText] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    try {
      return window.localStorage.getItem('asambasa_user_hypothesis') || ''
    } catch {
      return ''
    }
  })

  // Sinkronisasi status hipotesis ke localStorage
  const handleHypothesisChange = (val: string) => {
    setHypothesisText(val)
    try {
      window.localStorage.setItem('asambasa_user_hypothesis', val)
    } catch {
      // ignore storage error
    }
  }

  // Tandai langkah saat ini sebagai telah dibaca
  const handleConfirmRead = (step: number) => {
    setReadSteps((prev) => {
      const next = new Set(prev)
      next.add(step)
      return next
    })
  }

  // Cegah scroll pada body saat modal terbuka
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Cegah penutupan melalui tombol Escape jika prosedur wajib
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!isMandatory && onClose) {
          onClose()
        }
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isMandatory, onClose])

  if (!isOpen) return null

  const currentStageInfo = INQUIRY_STAGES[currentStep - 1]
  const isCurrentStepRead = readSteps.has(currentStep)
  const progressPercent = Math.round((currentStep / 7) * 100)

  const handleNext = () => {
    if (currentStep < 7) {
      const nextStep = currentStep + 1
      setCurrentStep(nextStep)
      setMaxStepReached((prev) => Math.max(prev, nextStep))
      // Scroll body modal kembali ke atas
      const scrollBody = document.querySelector('.onboarding-body-scroll')
      if (scrollBody) {
        scrollBody.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1)
      const scrollBody = document.querySelector('.onboarding-body-scroll')
      if (scrollBody) {
        scrollBody.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }

  const handleFinish = () => {
    if (currentStep === 7 && agreementChecked) {
      try {
        window.localStorage.setItem('asambasa_onboarding_completed', 'true')
      } catch {
        // ignore storage error
      }
      onComplete()
    }
  }

  return (
    <div
      className="onboarding-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-main-title"
      onClick={(e) => {
        // Hanya izinkan klik luar jika BUKAN mode wajib
        if (!isMandatory && e.target === e.currentTarget && onClose) {
          onClose()
        }
      }}
    >
      <div className="onboarding-card-wrapper animate-slide-up">
        {/* Top Header Card: Title, Branding, Progress Bar, & Stepper */}
        <div className="onboarding-header">
          <div className="onboarding-branding-block">
            <div className="onboarding-badge-row">
              <span className="onboarding-tag">
                <span className="onboarding-tag-pulse" />
                Inkuiri Terbimbing • Guided Inquiry
              </span>
              <span className="onboarding-step-counter">
                Tahap {currentStep} dari 7
              </span>
              {!isMandatory && onClose && (
                <button
                  type="button"
                  className="onboarding-close-btn"
                  onClick={onClose}
                  aria-label="Tutup Panduan"
                  title="Tutup Panduan"
                >
                  ✕
                </button>
              )}
            </div>

            <h1 id="onboarding-main-title" className="onboarding-hero-title">
              SELAMAT DATANG DI ASAMBASALAB!
            </h1>
            <p className="onboarding-hero-subtitle">
              Panduan Pembelajaran Asam Basa Berbasis Inkuiri Terbimbing
            </p>
          </div>

          {/* Linear Progress Bar */}
          <div className="onboarding-linear-progress-track" aria-hidden="true">
            <div
              className="onboarding-linear-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Stepper Progress Bar (7 Tahapan) */}
          <div className="onboarding-stepper" role="tablist" aria-label="Tahapan Inkuiri Terbimbing (7 Tahap)">
            {INQUIRY_STAGES.map((stage) => {
              const isPast = stage.step < currentStep
              const isCurrent = stage.step === currentStep
              const isClickable = stage.step <= maxStepReached

              return (
                <div
                  key={stage.step}
                  className={`stepper-node ${isCurrent ? 'active' : ''} ${
                    isPast ? 'completed' : ''
                  } ${isClickable ? 'clickable' : 'locked'}`}
                  onClick={() => {
                    if (isClickable) {
                      setCurrentStep(stage.step)
                      const scrollBody = document.querySelector('.onboarding-body-scroll')
                      if (scrollBody) {
                        scrollBody.scrollTo({ top: 0, behavior: 'smooth' })
                      }
                    }
                  }}
                  title={`Tahap ${stage.step}: ${stage.name}`}
                  role="tab"
                  aria-selected={isCurrent}
                >
                  <div className="stepper-bubble">
                    {isPast ? '✓' : stage.icon}
                  </div>
                  <span className="stepper-label">{stage.shortLabel}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Modal Dynamic Body Content */}
        <div className="onboarding-body-scroll">
          {/* =================================================================
              TAHAP 1: ORIENTASI (ENGAGE)
              ================================================================= */}
          {currentStep === 1 && (
            <div className="onboarding-step-content animate-fade-in">
              {/* Sambutan Pengantar Awal */}
              <div className="onboarding-welcome-callout">
                <div className="welcome-callout-icon">👋</div>
                <div className="welcome-callout-text">
                  <p>
                    <strong>Selamat datang di AsamBasaLab!</strong> Pada website ini, kamu akan mempelajari konsep asam dan basa melalui kegiatan penyelidikan, pengamatan, percobaan virtual, analisis, dan evaluasi. Ikuti setiap tahapan pembelajaran secara berurutan agar kamu dapat memahami konsep asam basa dengan lebih mudah. Bacalah petunjuk berikut sebelum memulai pembelajaran.
                  </p>
                </div>
              </div>

              {/* Banner Tahap 1 */}
              <div className="step-hero-banner warm-acid-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">🌟</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 1. ORIENTASI (ENGAGE)</span>
                  <h2 className="step-main-title">Mengenali Fenomena Asam dan Basa</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Pada tahap awal, kamu akan diperkenalkan dengan fenomena asam dan basa yang sering ditemukan dalam kehidupan sehari-hari. Perhatikan pertanyaan pemantik, gambar, atau fenomena yang disajikan. Amati perbedaan sifat bahan seperti jeruk nipis, cuka, sabun, dan bahan lainnya.
                </p>
              </div>

              {/* Ilustrasi Kontekstual Bahan Sehari-hari */}
              <div className="everyday-materials-preview-grid">
                <div className="material-pill-card acid-pill">
                  <span className="material-icon">🍋</span>
                  <div className="material-info">
                    <strong>Jeruk Nipis</strong>
                    <span>Asam sitrat alami • Rasa masam</span>
                  </div>
                </div>
                <div className="material-pill-card acid-pill">
                  <span className="material-icon">🥗</span>
                  <div className="material-info">
                    <strong>Cuka Dapur</strong>
                    <span>Asam asetat (CH₃COOH) • pH rendah</span>
                  </div>
                </div>
                <div className="material-pill-card base-pill">
                  <span className="material-icon">🧼</span>
                  <div className="material-info">
                    <strong>Sabun Mandi</strong>
                    <span>Basa berbusa • Terasa licin</span>
                  </div>
                </div>
                <div className="material-pill-card base-pill">
                  <span className="material-icon">💊</span>
                  <div className="material-info">
                    <strong>Obat Antasida</strong>
                    <span>Mg(OH)₂ / Al(OH)₃ • Penawar asam</span>
                  </div>
                </div>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Perhatikan pertanyaan pemantik atau fenomena sehari-hari yang tersedia di halaman Beranda.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Amati permasalahan yang berkaitan dengan sifat asam dan basa pada bahan di sekitarmu.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Bacalah pertanyaan pemantik yang disediakan untuk memicu rasa ingin tahu.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Pikirkan kemungkinan penyebab fenomena tersebut berdasarkan pengetahuan awal yang kamu miliki.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Membangkitkan rasa ingin tahu dan menghubungkan pengetahuan awal siswa dengan materi yang akan dipelajari.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Beranda</strong> (Pertanyaan Pemantik).</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 2: MERUMUSKAN MASALAH (QUESTIONING)
              ================================================================= */}
          {currentStep === 2 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner orange-acid-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">❓</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 2. MERUMUSKAN MASALAH (QUESTIONING)</span>
                  <h2 className="step-main-title">Menemukan dan Merumuskan Masalah</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Setelah mengamati fenomena, kamu akan diarahkan untuk menemukan permasalahan yang perlu diselidiki. Perhatikan pertanyaan yang tersedia dan pahami hal-hal yang ingin diketahui melalui kegiatan pembelajaran.
                </p>
              </div>

              {/* Kartu Contoh Rumusan Masalah Saintifik */}
              <div className="problem-highlight-card">
                <div className="problem-card-badge">Contoh Rumusan Masalah Penyelidikan:</div>
                <blockquote className="problem-quote-text">
                  "Bagaimana cara mengidentifikasi sifat keasaman atau kebasaan suatu larutan analit secara aman dan ilmiah tanpa mencicipinya? Serta bagaimana perubahan visual indikator lakmus maupun indikator alami mencerminkan konsentrasi ion H⁺ atau OH⁻ dalam larutan?"
                </blockquote>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Baca permasalahan yang disajikan pada bagian awal modul pembelajaran.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Identifikasi hal-hal yang belum kamu pahami seputar perbedaan sifat asam dan basa.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Perhatikan rumusan masalah yang tersedia agar fokus penyelidikanmu terarah.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Pahami hubungan antara fenomena yang diamati dengan konsep ilmiah asam dan basa.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Membantu siswa mengidentifikasi permasalahan dan menentukan fokus penyelidikan yang jelas.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Beranda</strong> &amp; <strong>Laboratorium Virtual</strong> (Bagian Rumusan Masalah &amp; <em>Research Question</em>).</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 3: MERUMUSKAN HIPOTESIS (HYPOTHESIS FORMULATION)
              ================================================================= */}
          {currentStep === 3 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner amber-acid-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">💡</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 3. MERUMUSKAN HIPOTESIS (HYPOTHESIS FORMULATION)</span>
                  <h2 className="step-main-title">Membuat Dugaan Sementara</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Sebelum melakukan penyelidikan, kamu perlu membuat dugaan sementara terhadap permasalahan yang diberikan. Dugaan tersebut harus didasarkan pada pengamatan dan pengetahuan awal yang kamu miliki.
                </p>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Perhatikan permasalahan yang akan diselidiki pada larutan sampel yang tersedia.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Buat dugaan sementara mengenai hasil yang mungkin diperoleh saat larutan diuji dengan indikator.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Gunakan pengetahuan awal dan logika sehari-hari untuk mendukung dugaan tersebut.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span><strong>Jangan khawatir</strong> apabila dugaan awalmu berbeda dengan hasil penyelidikan. Kamu akan membuktikannya melalui kegiatan berikutnya.</span>
                  </li>
                </ol>
              </div>

              {/* Kolom Catatan Dugaan Sementara Siswa (Interactive Scratchpad) */}
              <div className="hypothesis-interactive-card">
                <div className="hypothesis-q-header">
                  <span className="q-tag">Latihan Menyusun Dugaan Awal:</span>
                  <h3 className="hypothesis-q-title">
                    "Menurut dugaanmu, bagaimana perubahan warna kertas lakmus merah dan biru saat dicelupkan ke dalam larutan cuka dan air sabun?"
                  </h3>
                </div>

                <div className="hypothesis-input-group">
                  <label htmlFor="hypothesis-field-input" className="hypothesis-label">
                    Tuliskan dugaan sementaramu di bawah ini (tersimpan di perambanmu):
                  </label>
                  <textarea
                    id="hypothesis-field-input"
                    className="hypothesis-textarea"
                    rows={3}
                    placeholder="Contoh: Menurut dugaan saya, larutan cuka akan mengubah lakmus biru menjadi merah karena bersifat asam, sedangkan air sabun akan mengubah lakmus merah menjadi biru karena bersifat basa..."
                    value={hypothesisText}
                    onChange={(e) => handleHypothesisChange(e.target.value)}
                  />
                  <span className="hypothesis-char-hint">
                    {hypothesisText.length > 0
                      ? `✓ Dugaanmu tersimpan rapi (${hypothesisText.length} karakter)`
                      : 'Kamu dapat mengetik dugaanmu di sini atau langsung melanjutkan ke tahap berikutnya.'}
                  </span>
                </div>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Melatih siswa menyusun dugaan sementara berbasis bukti awal sebelum melakukan pembuktian eksperimental.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Panel <strong>Pilih Sampel &amp; Kunci Hipotesis</strong> di menu <strong>Laboratorium Virtual</strong>.</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 4: MENGUMPULKAN DATA (DATA COLLECTION / EXPLORE)
              ================================================================= */}
          {currentStep === 4 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner base-blue-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">🧪</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 4. MENGUMPULKAN DATA (DATA COLLECTION / EXPLORE)</span>
                  <h2 className="step-main-title">Melakukan Penyelidikan melalui Laboratorium Virtual</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Pada tahap ini, kamu akan melakukan penyelidikan menggunakan fitur Laboratorium Virtual. Kamu dapat mengamati sifat berbagai larutan dengan menggunakan indikator asam basa yang tersedia.
                </p>
              </div>

              {/* Visual Mini Kartu Alat & Reagen Lab */}
              <div className="lab-instruments-showcase">
                <div className="instrument-card">
                  <span className="inst-icon">🧪</span>
                  <strong>Rak Tabung Reaksi</strong>
                  <span>Wadah pengujian analit</span>
                </div>
                <div className="instrument-card">
                  <span className="inst-icon">💧</span>
                  <strong>Pipet &amp; Reagen Indikator</strong>
                  <span>Lakmus, PP, BTB, MO, Kol Ungu, Kunyit</span>
                </div>
                <div className="instrument-card">
                  <span className="inst-icon">📑</span>
                  <strong>Jurnal Pengamatan</strong>
                  <span>Pencatatan warna &amp; pH otomatis</span>
                </div>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Masuk ke menu <strong>Laboratorium Virtual</strong> pada navigasi website.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Pilih larutan sampel yang akan diuji (asam kuat, asam lemah, netral, basa lemah, atau basa kuat).</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Perhatikan prosedur pengujian yang tersedia pada meja laboratorium virtual.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Gunakan indikator lakmus maupun indikator cair untuk menguji larutan.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">5</span>
                    <span>Amati perubahan warna yang terjadi pada cairan tabung reaksi maupun kertas uji.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">6</span>
                    <span>Catat hasil pengamatan pada tabel observasi dan simpan ke dalam Buku Jurnal Praktikum.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Mengumpulkan informasi dan data hasil pengamatan untuk membantu menjawab permasalahan yang telah dirumuskan.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Laboratorium Virtual</strong> (`lab`) — Meja Praktikum Interaktif &amp; Buku Jurnal.</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 5: MENGANALISIS DATA DAN MENGUJI HIPOTESIS (DATA ANALYSIS / EXPLAIN)
              ================================================================= */}
          {currentStep === 5 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner sky-blue-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">📊</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 5. MENGANALISIS DATA DAN MENGUJI HIPOTESIS (DATA ANALYSIS / EXPLAIN)</span>
                  <h2 className="step-main-title">Menganalisis Hasil Penyelidikan</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Setelah memperoleh data dari laboratorium virtual, kamu akan mempelajari dan menganalisis hasil penyelidikan. Bandingkan hasil pengamatan dengan dugaan sementara yang telah dibuat.
                </p>
              </div>

              {/* Highlight Fitur Baru: Soal Pemantik & Tombol CEK JAWABAN */}
              <div className="inquiry-check-feature-highlight">
                <div className="feature-highlight-header">
                  <span className="highlight-tag">Fitur Uji Nalar Inkuiri:</span>
                  <h4>Pemeriksaan Mandiri via Tombol "CEK JAWABAN"</h4>
                </div>
                <p className="highlight-desc">
                  Pada setiap materi teori, terdapat soal pemantik pilihan ganda (A–E). Kamu harus memilih salah satu jawaban dan menekan tombol <strong>CEK JAWABAN</strong> untuk membuka pembahasan ilmiah serta mengaktifkan tombol melanjutkan ke materi berikutnya.
                </p>
                <div className="sample-check-btn-demo">
                  <span className="demo-btn-fake">🔍 CEK JAWABAN</span>
                  <span className="demo-hint-text">→ Menampilkan evaluasi benar/salah &amp; membuka tombol Lanjutkan</span>
                </div>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Perhatikan hasil pengamatan yang telah kamu peroleh dari pengujian laboratorium.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Pelajari penjelasan konsep pada bagian <strong>Materi Teori (Kupas Konsep)</strong>.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Hubungkan hasil percobaan dengan teori asam basa (Arrhenius, Brønsted–Lowry, dan Lewis).</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Bandingkan hasil penyelidikan empiris dengan hipotesis awal yang telah dibuat.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">5</span>
                    <span>Perhatikan soal pemantik (Uji Nalar Inkuiri) pada setiap bagian materi teori.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">6</span>
                    <span>Pilih jawaban dan tekan tombol <strong>CEK JAWABAN</strong> untuk mengetahui hasil pemeriksaan serta pembahasannya.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Membantu siswa menghubungkan bukti hasil penyelidikan dengan teori ilmiah serta mengevaluasi dugaan awal secara mendalam.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Materi Teori</strong> (`teori`), <strong>Skala pH</strong> (`skala`), dan <strong>Kalkulator pH</strong> (`kalkulator`).</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 6: MENARIK KESIMPULAN (CONCLUSION / ELABORATE)
              ================================================================= */}
          {currentStep === 6 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner teal-blue-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">🎯</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 6. MENARIK KESIMPULAN (CONCLUSION / ELABORATE)</span>
                  <h2 className="step-main-title">Menyusun Kesimpulan dan Menerapkan Konsep</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Setelah memahami hasil penyelidikan dan konsep yang dipelajari, kamu akan diarahkan untuk menyusun kesimpulan. Gunakan pemahaman yang telah diperoleh untuk menjelaskan fenomena asam dan basa serta menyelesaikan permasalahan dalam kehidupan sehari-hari.
                </p>
              </div>

              {/* Contoh Aplikasi Kontekstual */}
              <div className="elaboration-context-grid">
                <div className="context-card">
                  <span className="context-icon">🌾</span>
                  <strong>Pengapuran Tanah Masam</strong>
                  <p>Pemberian kapur dolomit (CaCO₃) untuk menetralkan pH tanah masam agar unsur hara terserap optimal.</p>
                </div>
                <div className="context-card">
                  <span className="context-icon">🛡️</span>
                  <strong>Mekanisme Obat Maag</strong>
                  <p>Suspensi Mg(OH)₂ menetralkan kelebihan asam lambung (HCl) secara aman tanpa merusak dinding organ lambung.</p>
                </div>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Simpulkan hasil penyelidikan berdasarkan data eksperimen dan teori yang diperoleh.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Hubungkan hasil penyelidikan dengan definisi spesi ionik asam dan basa.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Kerjakan tantangan atau permasalahan kontekstual yang disediakan di modul pembelajaran.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Terapkan konsep yang sudah dipelajari untuk menjelaskan fenomena lain dalam kehidupan sehari-hari.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Melatih siswa menyusun kesimpulan berdasarkan bukti empiris dan menerapkan konsep dalam situasi atau konteks baru.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Refleksi</strong> (`refleksi`) &amp; Bagian <strong>Aplikasi Sehari-hari</strong> pada Materi Teori.</span>
              </div>
            </div>
          )}

          {/* =================================================================
              TAHAP 7: EVALUASI (EVALUATE)
              ================================================================= */}
          {currentStep === 7 && (
            <div className="onboarding-step-content animate-fade-in">
              <div className="step-hero-banner gold-yellow-theme">
                <div className="step-hero-icon-wrap">
                  <span className="step-big-icon">🏆</span>
                </div>
                <div className="step-hero-text">
                  <span className="step-eyebrow">TAHAP 7. EVALUASI (EVALUATE)</span>
                  <h2 className="step-main-title">Mengukur Pemahaman melalui Kuis Mandiri</h2>
                </div>
              </div>

              {/* Penjelasan untuk Siswa */}
              <div className="onboarding-explanation-card">
                <div className="section-label-chip">Penjelasan untuk Siswa</div>
                <p>
                  Pada tahap terakhir, kamu akan mengukur pemahaman terhadap materi asam dan basa melalui kuis mandiri. Kerjakan soal yang tersedia secara mandiri berdasarkan pengetahuan dan hasil pembelajaran yang telah kamu peroleh.
                </p>
              </div>

              {/* Yang Harus Dilakukan Siswa */}
              <div className="onboarding-instruction-card">
                <div className="instruction-card-title">
                  <span className="instruction-icon">📋</span>
                  <strong>Yang Harus Dilakukan Siswa:</strong>
                </div>
                <ol className="instruction-list-ordered">
                  <li>
                    <span className="list-dot-num">1</span>
                    <span>Masuk ke menu <strong>Kuis Mandiri</strong> pada sidebar navigasi.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">2</span>
                    <span>Baca setiap pertanyaan penalaran HOTS dengan cermat dan saksama.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">3</span>
                    <span>Pilih jawaban yang paling tepat dari pilihan yang tersedia.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">4</span>
                    <span>Periksa hasil pengerjaan, skor capaian, dan ulasan pembahasan saintifik instan.</span>
                  </li>
                  <li>
                    <span className="list-dot-num">5</span>
                    <span>Pelajari kembali materi apabila masih terdapat konsep yang belum sepenuhnya kamu kuasai.</span>
                  </li>
                </ol>
              </div>

              {/* Tujuan Tahap Ini */}
              <div className="stage-goal-box">
                <span className="goal-icon">🎯</span>
                <div className="goal-text">
                  <strong>Tujuan Tahap Ini:</strong>
                  <p>Mengetahui tingkat pemahaman siswa terhadap materi asam dan basa setelah mengikuti seluruh rangkaian pembelajaran inkuiri terbimbing.</p>
                </div>
              </div>

              {/* Fitur Terkait di Website */}
              <div className="feature-link-badge-box">
                <span className="feature-pin-icon">📍</span>
                <span><strong>Fitur Website yang Digunakan:</strong> Menu <strong>Kuis Formatif Mandiri</strong> (`kuis`) — 10 Soal HOTS &amp; Analisis Hasil.</span>
              </div>

              {/* Ringkasan 7 Tahap & Checklist Kesiapan Siswa */}
              <div className="readiness-summary-card">
                <div className="readiness-summary-header">
                  <span className="summary-icon">🎓</span>
                  <h4>Ringkasan 7 Alur Inkuiri Terbimbing di AsamBasaLab</h4>
                </div>
                <div className="summary-stages-chips">
                  <span className="chip-item">1. Orientasi</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item">2. Masalah</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item">3. Hipotesis</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item">4. Lab Virtual</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item">5. Analisis</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item">6. Kesimpulan</span>
                  <span className="chip-arrow">→</span>
                  <span className="chip-item highlight-chip">7. Evaluasi</span>
                </div>
              </div>

              {/* Checkbox Konfirmasi Wajib Sebelum Masuk ke Beranda */}
              <div className="agreement-wrapper">
                <label className="agreement-checkbox-label">
                  <input
                    type="checkbox"
                    className="agreement-checkbox-input"
                    checked={agreementChecked}
                    onChange={(e) => setAgreementChecked(e.target.checked)}
                  />
                  <span className="agreement-text">
                    <strong>Saya telah membaca dan memahami seluruh 7 tahapan prosedur pembelajaran AsamBasaLab berbasis Inkuiri Terbimbing.</strong>
                  </span>
                </label>
                {!agreementChecked && (
                  <span className="agreement-hint-text">
                    * Centang kotak pernyataan di atas untuk mengaktifkan tombol Mulai Pembelajaran.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Indikator Konfirmasi Telah Selesai Membaca Tahapan (Tahap 1–6) */}
          {currentStep < 7 && (
            <div className="step-read-confirm-bar">
              <button
                type="button"
                className={`btn-confirm-read ${isCurrentStepRead ? 'is-read' : 'not-read'}`}
                onClick={() => handleConfirmRead(currentStep)}
                aria-label={`Konfirmasi telah membaca petunjuk Tahap ${currentStep}`}
              >
                <span className="confirm-icon">{isCurrentStepRead ? '✓' : '📖'}</span>
                <span>
                  {isCurrentStepRead
                    ? `Tahap ${currentStep} (${currentStageInfo.name}) telah selesai dipelajari`
                    : `Konfirmasi: Saya telah selesai membaca petunjuk Tahap ${currentStep}`}
                </span>
              </button>
              {!isCurrentStepRead && (
                <span className="confirm-hint">
                  * Klik tombol konfirmasi di atas untuk mengaktifkan tombol SELANJUTNYA
                </span>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer Navigation Controls */}
        <div className="onboarding-footer">
          <div className="footer-left-info">
            <span className="footer-guide-note">
              {currentStep < 7
                ? `Tahap ${currentStep} dari 7: ${currentStageInfo.name}`
                : 'Konfirmasi pemahaman prosedur untuk mulai belajar di Beranda.'}
            </span>
          </div>

          <div className="footer-button-group">
            {/* Tombol KEMBALI */}
            <button
              type="button"
              className="btn btn-onboarding-secondary"
              onClick={handlePrev}
              disabled={currentStep === 1}
              aria-label="Kembali ke tahapan sebelumnya"
            >
              <span>← KEMBALI</span>
            </button>

            {/* Tombol SELANJUTNYA (Tahap 1–6) */}
            {currentStep < 7 ? (
              <button
                type="button"
                className="btn btn-onboarding-primary"
                onClick={handleNext}
                disabled={!isCurrentStepRead}
                aria-label={`Lanjut ke Tahap ${currentStep + 1}`}
                title={!isCurrentStepRead ? 'Konfirmasi membaca petunjuk terlebih dahulu' : 'Lanjut ke tahap berikutnya'}
              >
                <span>SELANJUTNYA →</span>
              </button>
            ) : (
              /* Tombol MULAI PEMBELAJARAN (Tahap 7) */
              <button
                type="button"
                className={`btn btn-onboarding-finish ${
                  !agreementChecked ? 'disabled-finish' : 'ready-finish'
                }`}
                onClick={handleFinish}
                disabled={!agreementChecked}
                aria-label="Mulai Pembelajaran dan Masuk ke Beranda"
              >
                <span>🚀 MULAI PEMBELAJARAN</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
