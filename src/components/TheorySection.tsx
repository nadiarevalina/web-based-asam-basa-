import { useState } from 'react'
import { AcademicReference, Citation } from './AcademicReference'

type TheoryTabId = 'pengantar' | 'teori' | 'sifat' | 'kehidupan' | 'netralisasi'

interface TheoryTabInfo {
  id: TheoryTabId
  number: string
  title: string
}

const THEORY_TABS: TheoryTabInfo[] = [
  { id: 'pengantar', number: '01', title: 'Mengenal Asam & Basa Umum' },
  { id: 'teori', number: '02', title: '3 Teori Para Ahli' },
  { id: 'sifat', number: '03', title: 'Sifat Fisis & Kimia' },
  { id: 'kehidupan', number: '04', title: 'Aplikasi Sehari-hari' },
  { id: 'netralisasi', number: '05', title: 'Reaksi Netralisasi' },
]

interface TheoryNextNavProps {
  currentTab: TheoryTabId
  onNavigateNext: (nextTab: TheoryTabId) => void
  onBackToList: () => void
  isLocked?: boolean
  lockedMessage?: string
}

function TheoryNextNav({
  currentTab,
  onNavigateNext,
  onBackToList,
  isLocked = false,
  lockedMessage,
}: TheoryNextNavProps) {
  const currentIndex = THEORY_TABS.findIndex((t) => t.id === currentTab)
  const isLast = currentIndex === THEORY_TABS.length - 1
  const nextTab = !isLast ? THEORY_TABS[currentIndex + 1] : null

  if (isLast) {
    return (
      <div className={`theory-next-action-card is-final ${isLocked ? 'is-locked' : ''}`}>
        <div className="theory-next-info">
          <span className={`theory-next-badge ${isLocked ? 'badge-locked' : 'badge-success'}`}>
            {isLocked ? '🔒 Akses Terkunci' : 'Materi Selesai'}
          </span>
          <p className="theory-next-desc">
            {isLocked
              ? (lockedMessage || 'Selesaikan soal pemantik "Uji Nalar Inkuiri" di atas dan klik "Cek Jawaban" untuk menyelesaikan seluruh materi teori.')
              : 'Anda telah menyelesaikan seluruh materi teori (01–05).'}
          </p>
        </div>
        <button
          type="button"
          className={`btn-theory-next-step btn-theory-return ${isLocked ? 'is-locked' : ''}`}
          onClick={onBackToList}
          disabled={isLocked}
          aria-label="Kembali ke Daftar Materi Teori"
        >
          <span className="return-icon" aria-hidden="true">&#8679;</span>
          <span>Kembali ke Daftar Materi</span>
        </button>
      </div>
    )
  }

  return (
    <div className={`theory-next-action-card ${isLocked ? 'is-locked' : ''}`}>
      <div className="theory-next-info">
        <span className={`theory-next-badge ${isLocked ? 'badge-locked' : ''}`}>
          {isLocked ? '🔒 Akses Terkunci' : 'Materi Selanjutnya'}
        </span>
        <p className="theory-next-desc">
          {isLocked
            ? (lockedMessage || 'Selesaikan soal pemantik "Uji Nalar Inkuiri" di atas dan klik "Cek Jawaban" untuk membuka materi ini.')
            : <>Lanjut ke: <strong>{nextTab?.number} • {nextTab?.title}</strong></>}
        </p>
      </div>
      <button
        type="button"
        className={`btn-theory-next-step ${isLocked ? 'is-locked' : ''}`}
        onClick={() => !isLocked && nextTab && onNavigateNext(nextTab.id)}
        disabled={isLocked}
        aria-label={`Lanjut ke Materi Berikutnya: ${nextTab?.title}`}
      >
        <span>Lanjut ke Materi Berikutnya</span>
        <span className="next-arrow-icon" aria-hidden="true">&rarr;</span>
      </button>
    </div>
  )
}

interface InquiryOption {
  key: string
  text: string
}

interface TheoryInquiryBoxProps {
  badge?: string
  title: string
  question: React.ReactNode
  options: InquiryOption[]
  correctKey: string
  selectedKey: string | null
  submittedKey: string | null
  isSubmitted: boolean
  onSelect: (key: string) => void
  onCheck: () => void
  onNavigateNext: () => void
  nextLabel?: string
  isLastTab?: boolean
  correctExplanation: React.ReactNode
  incorrectExplanation: React.ReactNode
}

function TheoryInquiryBox({
  badge = 'Uji Nalar Inkuiri',
  title,
  question,
  options,
  correctKey,
  selectedKey,
  submittedKey,
  isSubmitted,
  onSelect,
  onCheck,
  onNavigateNext,
  nextLabel,
  isLastTab = false,
  correctExplanation,
  incorrectExplanation,
}: TheoryInquiryBoxProps) {
  const evaluatedKey = submittedKey || selectedKey
  const isCorrect = isSubmitted && evaluatedKey === correctKey

  return (
    <div className="theory-check-box" id={`inquiry-box-${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
      <div className="check-box-header">
        <span className="check-box-badge">{badge}</span>
        <h4 className="check-box-title">{title}</h4>
      </div>
      <p className="check-question-text">{question}</p>

      <div className="check-options-list" role="radiogroup" aria-label={title}>
        {options.map((opt) => {
          const isSelected = selectedKey === opt.key
          let statusClass = ''
          let optionTag = null

          if (isSubmitted) {
            if (opt.key === evaluatedKey) {
              if (isCorrect) {
                statusClass = 'is-correct'
                optionTag = <span className="check-option-tag correct-tag">✓ Pilihan Anda (Benar)</span>
              } else {
                statusClass = 'is-incorrect'
                optionTag = <span className="check-option-tag your-choice-tag">✗ Pilihan Anda</span>
              }
            } else if (opt.key === correctKey) {
              statusClass = 'is-correct-target'
              optionTag = <span className="check-option-tag correct-tag">★ Kunci Jawaban</span>
            } else if (isSelected) {
              statusClass = 'selected'
            }
          } else if (isSelected) {
            statusClass = 'selected'
          }

          return (
            <button
              key={opt.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`check-option-item ${statusClass}`}
              onClick={() => onSelect(opt.key)}
            >
              <span className="check-option-key">{opt.key}</span>
              <span className="check-option-text">{opt.text}</span>
              {optionTag}
            </button>
          )
        })}
      </div>

      {/* Baris Tombol Cek Jawaban & Status */}
      <div className="inquiry-action-row">
        <button
          type="button"
          className={`btn-check-answer ${isSubmitted ? 'is-checked' : ''}`}
          onClick={onCheck}
          disabled={!selectedKey}
          aria-label="Cek Jawaban Soal Pemantik"
        >
          <span aria-hidden="true">{isSubmitted ? '↻' : '🔍'}</span>
          <span>{isSubmitted ? 'Periksa Ulang Jawaban' : 'CEK JAWABAN'}</span>
        </button>

        <div className="inquiry-status-hint">
          {!selectedKey && (
            <span>Pilih salah satu opsi jawaban (A–E) di atas untuk mengaktifkan tombol <strong>CEK JAWABAN</strong>.</span>
          )}
          {selectedKey && !isSubmitted && (
            <span>
              Opsi <strong>{selectedKey}</strong> dipilih. Klik tombol <strong>CEK JAWABAN</strong> untuk memeriksa analisis ilmiah.
            </span>
          )}
          {isSubmitted && (
            <span>
              {isCorrect ? (
                <strong style={{ color: '#16a34a' }}>✓ Pemeriksaan selesai: Konsep yang Anda pilih tepat!</strong>
              ) : (
                <strong style={{ color: '#b45309' }}>⚠️ Pemeriksaan selesai: Pelajari pembahasan ilmiah di bawah ini.</strong>
              )}
            </span>
          )}
        </div>
      </div>

      {/* Umpan Balik dan Pembahasan Ilmiah */}
      {isSubmitted && (
        <div className={`check-feedback-box ${isCorrect ? 'correct' : 'incorrect'}`}>
          <div className="feedback-status-header">
            <span className="feedback-status-icon" aria-hidden="true">
              {isCorrect ? '✓' : '⚠️'}
            </span>
            <span>{isCorrect ? 'Jawaban Benar!' : 'Jawaban Belum Tepat'}</span>
          </div>
          <div className="feedback-explanation">
            {isCorrect ? correctExplanation : incorrectExplanation}
          </div>

          {/* Tombol Lanjutkan ke Materi Berikutnya */}
          <div className="inquiry-nav-next-wrap">
            <button
              type="button"
              className="btn-inquiry-continue"
              onClick={onNavigateNext}
              aria-label={isLastTab ? 'Selesai & Kembali ke Daftar Materi' : 'Lanjutkan ke Materi Berikutnya'}
            >
              <span>{isLastTab ? 'Selesai & Kembali ke Daftar Materi' : 'LANJUTKAN KE MATERI BERIKUTNYA'}</span>
              <span aria-hidden="true">{isLastTab ? '⇪' : '→'}</span>
            </button>
            <span className="inquiry-nav-hint">
              {isLastTab
                ? 'Anda telah menyelesaikan seluruh materi teori (01–05).'
                : `Lanjut ke: ${nextLabel || 'Materi Berikutnya'}`}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function TheorySection() {
  const [activeTab, setActiveTab] = useState<TheoryTabId>('pengantar')

  // Interactive Inquiry Check State for each tab (dengan fallback localStorage)
  const [quiz0Answer, setQuiz0Answer] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q0_ans') || null
    } catch {
      return null
    }
  })
  const [quiz0Submitted, setQuiz0Submitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asb_theory_q0_sub') === 'true'
    } catch {
      return false
    }
  })
  const [quiz0Selected, setQuiz0Selected] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q0_ans') || null
    } catch {
      return null
    }
  })

  const [quiz1Answer, setQuiz1Answer] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q1_ans') || null
    } catch {
      return null
    }
  })
  const [quiz1Submitted, setQuiz1Submitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asb_theory_q1_sub') === 'true'
    } catch {
      return false
    }
  })
  const [quiz1Selected, setQuiz1Selected] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q1_ans') || null
    } catch {
      return null
    }
  })

  const [quiz2Answer, setQuiz2Answer] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q2_ans') || null
    } catch {
      return null
    }
  })
  const [quiz2Submitted, setQuiz2Submitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asb_theory_q2_sub') === 'true'
    } catch {
      return false
    }
  })
  const [quiz2Selected, setQuiz2Selected] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q2_ans') || null
    } catch {
      return null
    }
  })

  const [quiz3Answer, setQuiz3Answer] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q3_ans') || null
    } catch {
      return null
    }
  })
  const [quiz3Submitted, setQuiz3Submitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asb_theory_q3_sub') === 'true'
    } catch {
      return false
    }
  })
  const [quiz3Selected, setQuiz3Selected] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q3_ans') || null
    } catch {
      return null
    }
  })

  const [quiz4Answer, setQuiz4Answer] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q4_ans') || null
    } catch {
      return null
    }
  })
  const [quiz4Submitted, setQuiz4Submitted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asb_theory_q4_sub') === 'true'
    } catch {
      return false
    }
  })
  const [quiz4Selected, setQuiz4Selected] = useState<string | null>(() => {
    try {
      return localStorage.getItem('asb_theory_q4_ans') || null
    } catch {
      return null
    }
  })

  const handleSelectQuiz0 = (key: string) => {
    setQuiz0Selected(key)
  }
  const handleCheckQuiz0 = () => {
    if (!quiz0Selected) return
    setQuiz0Answer(quiz0Selected)
    setQuiz0Submitted(true)
    try {
      localStorage.setItem('asb_theory_q0_ans', quiz0Selected)
      localStorage.setItem('asb_theory_q0_sub', 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleSelectQuiz1 = (key: string) => {
    setQuiz1Selected(key)
  }
  const handleCheckQuiz1 = () => {
    if (!quiz1Selected) return
    setQuiz1Answer(quiz1Selected)
    setQuiz1Submitted(true)
    try {
      localStorage.setItem('asb_theory_q1_ans', quiz1Selected)
      localStorage.setItem('asb_theory_q1_sub', 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleSelectQuiz2 = (key: string) => {
    setQuiz2Selected(key)
  }
  const handleCheckQuiz2 = () => {
    if (!quiz2Selected) return
    setQuiz2Answer(quiz2Selected)
    setQuiz2Submitted(true)
    try {
      localStorage.setItem('asb_theory_q2_ans', quiz2Selected)
      localStorage.setItem('asb_theory_q2_sub', 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleSelectQuiz3 = (key: string) => {
    setQuiz3Selected(key)
  }
  const handleCheckQuiz3 = () => {
    if (!quiz3Selected) return
    setQuiz3Answer(quiz3Selected)
    setQuiz3Submitted(true)
    try {
      localStorage.setItem('asb_theory_q3_ans', quiz3Selected)
      localStorage.setItem('asb_theory_q3_sub', 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  const handleSelectQuiz4 = (key: string) => {
    setQuiz4Selected(key)
  }
  const handleCheckQuiz4 = () => {
    if (!quiz4Selected) return
    setQuiz4Answer(quiz4Selected)
    setQuiz4Submitted(true)
    try {
      localStorage.setItem('asb_theory_q4_ans', quiz4Selected)
      localStorage.setItem('asb_theory_q4_sub', 'true')
    } catch {
      /* ignore storage errors */
    }
  }

  // Navigasi ke materi berikutnya dengan smooth scroll ke atas materi
  const handleNavigateNext = (nextTab: TheoryTabId) => {
    setActiveTab(nextTab)
    requestAnimationFrame(() => {
      setTimeout(() => {
        const section = document.getElementById('teori-section')
        if (section) {
          const topOffset = section.getBoundingClientRect().top + window.pageYOffset - 70
          window.scrollTo({
            top: Math.max(0, topOffset),
            behavior: 'smooth',
          })
        }
      }, 50)
    })
  }

  // Kembali ke awal daftar materi teori (Tab Pengantar)
  const handleBackToMaterialList = () => {
    setActiveTab('pengantar')
    requestAnimationFrame(() => {
      setTimeout(() => {
        const section = document.getElementById('teori-section')
        if (section) {
          const topOffset = section.getBoundingClientRect().top + window.pageYOffset - 70
          window.scrollTo({
            top: Math.max(0, topOffset),
            behavior: 'smooth',
          })
        }
      }, 50)
    })
  }

  return (
    <section id="teori-section" className="content-section" aria-labelledby="teori-heading">
      <div className="section-header-left">
        <div className="section-tag-row">
          <span className="section-module-pill">Modul 1 • Tahap 2 Inkuiri</span>
          <span className="section-topic-pill">Merumuskan Masalah &amp; Eksplorasi Konseptual</span>
        </div>
        <h2 id="teori-heading" className="section-title">
          Mengenal Asam, Basa, dan Karakteristiknya
        </h2>
        <p className="section-description">
          Awali pemahaman dengan mengenali hakikat asam dan basa secara umum, sebelum mendalami evolusi pemikiran para kimiawan (Arrhenius, Brønsted–Lowry, Lewis), sifat fisis-kimia larutan, serta perannya dalam kehidupan sehari-hari melalui penyelidikan ilmiah terbimbing.
        </p>
      </div>

      {/* Interactive Tabs (5 Bagian Pembelajaran Terstruktur) */}
      <div className="theory-tabs-nav" role="tablist" aria-label="Tab Materi Teori">
        <button
          type="button"
          role="tab"
          id="tab-btn-pengantar"
          aria-selected={activeTab === 'pengantar'}
          aria-controls="tabpanel-pengantar"
          className={`theory-tab-btn ${activeTab === 'pengantar' ? 'active' : ''}`}
          onClick={() => setActiveTab('pengantar')}
        >
          <span className="tab-btn-num">01</span>
          <span className="tab-btn-title">Mengenal Asam &amp; Basa Umum</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-teori"
          aria-selected={activeTab === 'teori'}
          aria-controls="tabpanel-teori"
          className={`theory-tab-btn ${activeTab === 'teori' ? 'active' : ''}`}
          onClick={() => setActiveTab('teori')}
        >
          <span className="tab-btn-num">02</span>
          <span className="tab-btn-title">3 Teori Para Ahli</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-sifat"
          aria-selected={activeTab === 'sifat'}
          aria-controls="tabpanel-sifat"
          className={`theory-tab-btn ${activeTab === 'sifat' ? 'active' : ''}`}
          onClick={() => setActiveTab('sifat')}
        >
          <span className="tab-btn-num">03</span>
          <span className="tab-btn-title">Sifat Fisis &amp; Kimia</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-kehidupan"
          aria-selected={activeTab === 'kehidupan'}
          aria-controls="tabpanel-kehidupan"
          className={`theory-tab-btn ${activeTab === 'kehidupan' ? 'active' : ''}`}
          onClick={() => setActiveTab('kehidupan')}
        >
          <span className="tab-btn-num">04</span>
          <span className="tab-btn-title">Aplikasi Sehari-hari</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-btn-netralisasi"
          aria-selected={activeTab === 'netralisasi'}
          aria-controls="tabpanel-netralisasi"
          className={`theory-tab-btn ${activeTab === 'netralisasi' ? 'active' : ''}`}
          onClick={() => setActiveTab('netralisasi')}
        >
          <span className="tab-btn-num">05</span>
          <span className="tab-btn-title">Reaksi Netralisasi</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="theory-tab-content">
        {/* Tab 1: Mengenal Asam dan Basa Secara Umum */}
        {activeTab === 'pengantar' && (
          <div
            id="tabpanel-pengantar"
            role="tabpanel"
            aria-labelledby="tab-btn-pengantar"
            className="theory-panel"
          >
            {/* Header Pengantar */}
            <div className="intro-section-hero">
              <span className="intro-hero-badge">Penyelidikan Konsep Awal</span>
              <h3 className="intro-hero-title">Mengenal Asam dan Basa Secara Umum</h3>
              <p className="intro-hero-lead">
                Sebelum menelaah evolusi teori asam-basa menurut para ahli kimia, penting bagi kita untuk memahami terlebih dahulu pengertian, karakteristik pembeda, contoh zat nyata, serta cara sederhana membedakan larutan asam dan basa dalam kehidupan sehari-hari <Citation source="openstax" narrative />.
              </p>
            </div>

            {/* Bagian A & B: Pengertian Asam & Basa Secara Umum */}
            <div className="intro-concept-grid">
              {/* Card Pengertian Asam */}
              <div className="theory-detail-card intro-acid-card">
                <div className="theory-card-header">
                  <span className="theory-year">Definisi Konseptual</span>
                  <h3 className="theory-card-title">A. Pengertian Asam Secara Umum</h3>
                  <span className="theory-badge-keyword">Ion Hidronium (H₃O⁺)</span>
                </div>
                <div className="theory-card-body">
                  <p className="theory-explanation">
                    Dalam konteks larutan berpelarut air, <strong>asam</strong> didefinisikan sebagai zat yang memiliki karakteristik menghasilkan atau meningkatkan konsentrasi ion hidronium (<code>H₃O⁺</code>) <Citation source="openstax" /> <Citation source="purdue" />.
                  </p>
                  <p className="theory-sub-explanation">
                    Secara sederhana, ketika molekul asam dilarutkan ke dalam air, ia melepaskan partikel ion hidrogen (<code>H⁺</code>). Karena ion <code>H⁺</code> berupa proton tunggal bermuatan positif tinggi yang sangat tidak stabil sendirian, partikel ini segera terikat pada pasangan elektron bebas molekul air (<code>H₂O</code>) membentuk ion hidronium (<code>H₃O⁺</code>). Keberadaan ion <code>H₃O⁺</code> inilah yang secara langsung menentukan derajat keasaman, memicu rasa masam pada bahan makanan, dan mengubah warna zat indikator <Citation source="libretexts" />.
                  </p>

                  <div className="theory-definition-box acid-def">
                    <strong>Contoh Senyawa Asam dalam Sains &amp; Kehidupan:</strong>
                    <ul className="intro-compound-list">
                      <li>
                        <strong>Asam Klorida (<code>HCl</code>):</strong> Asam mineral kuat yang secara alami diproduksi di lambung manusia untuk mengaktifkan enzim pencernaan dan membunuh mikroorganisme berbahaya <Citation source="chang" />.
                      </li>
                      <li>
                        <strong>Asam Asetat (<code>CH₃COOH</code>):</strong> Asam organik lemah yang memberikan cita rasa masam dan aroma tajam pada cuka dapur (kadar 4–8%) <Citation source="purdue" />.
                      </li>
                      <li>
                        <strong>Asam Sitrat (<code>C₆H₈O₇</code>):</strong> Asam organik triprotik alami yang banyak terkandung pada buah jeruk, lemon, dan limau <Citation source="libretexts" />.
                      </li>
                      <li>
                        <strong>Asam Askorbat (Vitamin C / <code>C₆H₈O₆</code>):</strong> Asam organik esensial yang bertindak sebagai antioksidan alami penunjang sistem kekebalan tubuh.
                      </li>
                    </ul>
                    <div className="chem-equation-group">
                      <span className="equation-label">Persamaan Reaksi Ionisasi Asam dalam Air:</span>
                      <div className="chem-equation">
                        HCl(aq) + H₂O(l) → H₃O⁺(aq) + Cl⁻(aq)
                      </div>
                      <div className="chem-equation">
                        CH₃COOH(aq) + H₂O(l) ⇌ H₃O⁺(aq) + CH₃COO⁻(aq)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Pengertian Basa */}
              <div className="theory-detail-card intro-base-card">
                <div className="theory-card-header">
                  <span className="theory-year">Definisi Konseptual</span>
                  <h3 className="theory-card-title">B. Pengertian Basa Secara Umum</h3>
                  <span className="theory-badge-keyword">Ion Hidroksida (OH⁻)</span>
                </div>
                <div className="theory-card-body">
                  <p className="theory-explanation">
                    <strong>Basa</strong> merupakan zat yang memiliki karakteristik meningkatkan konsentrasi ion hidroksida (<code>OH⁻</code>) dalam larutan air atau memiliki kemampuan untuk menerima/menarik proton (<code>H⁺</code>), bergantung pada konteks reaksi kimianya <Citation source="openstax" /> <Citation source="purdue" />.
                  </p>
                  <p className="theory-sub-explanation">
                    Dalam pemahaman siswa kelas XI, larutan basa umumnya memiliki rasa pahit dan terasa licin saat disentuh dengan jari (akibat reaksi saponifikasi dengan lapisan lipid/minyak alami pada kulit). Di dalam medium air, basa dapat terionisasi langsung melepaskan ion <code>OH⁻</code> bebas atau bertindak menarik proton dari molekul air sehingga meningkatkan jumlah ion hidroksida di dalam larutan <Citation source="libretexts" />.
                  </p>

                  <div className="theory-definition-box base-def">
                    <strong>Contoh Senyawa Basa dalam Sains &amp; Kehidupan:</strong>
                    <ul className="intro-compound-list">
                      <li>
                        <strong>Natrium Hidroksida (<code>NaOH</code>):</strong> Dikenal luas sebagai soda api, basa kuat yang digunakan dalam pembuatan sabun batang dan pelarut sumbatan pipa <Citation source="chang" />.
                      </li>
                      <li>
                        <strong>Kalium Hidroksida (<code>KOH</code>):</strong> Basa kuat yang digunakan pada produksi sabun cair dan larutan elektrolit baterai alkalin.
                      </li>
                      <li>
                        <strong>Amonia (<code>NH₃</code>):</strong> Basa gas berbau menyengat yang mudah larut dalam air membentuk larutan basa lemah, digunakan pada pembersih kaca dan pupuk tanaman <Citation source="openstax" />.
                      </li>
                      <li>
                        <strong>Magnesium Hidroksida (<code>Mg(OH)₂</code>):</strong> Basa anorganik yang sukar larut dalam air sehingga aman diminum sebagai suspensi obat antasida (maag) untuk menetralkan asam lambung <Citation source="purdue" />.
                      </li>
                    </ul>
                    <div className="chem-equation-group">
                      <span className="equation-label">Persamaan Reaksi Pembentukan Basa dalam Air:</span>
                      <div className="chem-equation">
                        NaOH(s) → Na⁺(aq) + OH⁻(aq)
                      </div>
                      <div className="chem-equation">
                        NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian C: Karakteristik Umum Asam dan Basa */}
            <div className="theory-summary-table-wrap">
              <div className="table-header-box">
                <span className="table-badge">Tabel Karakteristik</span>
                <h4 className="table-caption">C. Perbandingan Sifat Umum Larutan Asam, Netral, dan Basa</h4>
                <p className="table-lead-text">
                  Karakteristik komparatif larutan asam, netral, dan basa pada kondisi standar laboratorium (suhu 25°C, tekanan 1 atm) <Citation source="purdue" />:
                </p>
              </div>
              <div className="table-responsive">
                <table className="chem-table">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: '22%' }}>Parameter Uji</th>
                      <th scope="col" style={{ width: '26%' }}>Larutan Asam</th>
                      <th scope="col" style={{ width: '26%' }}>Larutan Netral</th>
                      <th scope="col" style={{ width: '26%' }}>Larutan Basa</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Nilai pH (Kondisi 25°C)</strong></td>
                      <td><code>pH &lt; 7</code> (semakin kecil nilainya, keasaman makin kuat)</td>
                      <td><code>pH = 7</code> (tepat seimbang)</td>
                      <td><code>pH &gt; 7</code> (semakin besar nilainya, kebasaan makin kuat)</td>
                    </tr>
                    <tr>
                      <td><strong>Partikel Penentu Sifat</strong></td>
                      <td>Menghasilkan ion <code>H₃O⁺</code> (<code>[H₃O⁺] &gt; [OH⁻]</code>)</td>
                      <td>Jumlah seimbang: <code>[H₃O⁺] = [OH⁻] = 10⁻⁷ M</code></td>
                      <td>Meningkatkan ion <code>OH⁻</code> (<code>[OH⁻] &gt; [H₃O⁺]</code>) atau akseptor proton</td>
                    </tr>
                    <tr>
                      <td><strong>Kertas Lakmus Biru</strong></td>
                      <td><span className="lakmus-pill lakmus-red">Berubah jadi Merah</span></td>
                      <td><span className="lakmus-pill lakmus-blue">Tetap Berwarna Biru</span></td>
                      <td><span className="lakmus-pill lakmus-blue">Tetap Berwarna Biru</span></td>
                    </tr>
                    <tr>
                      <td><strong>Kertas Lakmus Merah</strong></td>
                      <td><span className="lakmus-pill lakmus-red">Tetap Berwarna Merah</span></td>
                      <td><span className="lakmus-pill lakmus-red">Tetap Berwarna Merah</span></td>
                      <td><span className="lakmus-pill lakmus-blue">Berubah jadi Biru</span></td>
                    </tr>
                    <tr>
                      <td><strong>Rasa (Bahan Pangan/Makanan)</strong></td>
                      <td>Masam segar (contoh: sari buah, cuka)</td>
                      <td>Tawar / netral (air minum murni)</td>
                      <td>Pahit (hanya dicicipi pada bahan makanan)</td>
                    </tr>
                    <tr>
                      <td><strong>Tekstur Sentuhan Kulit</strong></td>
                      <td>Dapat terasa perih / menyengat jika pekat</td>
                      <td>Biasa seperti air</td>
                      <td>Terasa licin seperti sabun (efek saponifikasi)</td>
                    </tr>
                    <tr>
                      <td><strong>Reaksi dengan Logam Aktif (Zn, Mg)</strong></td>
                      <td>Bersifat korosif; melepaskan gas hidrogen (<code>H₂↑</code>)</td>
                      <td>Tidak mengalami reaksi</td>
                      <td>Sebagian besar tidak bereaksi</td>
                    </tr>
                    <tr>
                      <td><strong>Reaksi dengan Garam Karbonat</strong></td>
                      <td>Menghasilkan buih gas karbon dioksida (<code>CO₂↑</code>)</td>
                      <td>Tidak bereaksi</td>
                      <td>Tidak bereaksi</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="table-note-box">
                <span className="note-icon" aria-hidden="true">💡</span>
                <span>
                  <strong>Konsep Fundamental Larutan Netral:</strong> Pada suhu 25°C, air murni mengalami ionisasi mandiri (autoionisasi) membentuk ion <code>H₃O⁺</code> dan <code>OH⁻</code> dalam konsentrasi yang sama persis: <code>[H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M</code> dengan nilai <code>Kw = 1.0 × 10⁻¹⁴</code>. Karena konsentrasi kedua ion seimbang, larutan netral memiliki nilai <code>pH = -log(10⁻⁷) = 7</code> <Citation source="chang" />.
                </span>
              </div>
            </div>

            {/* Bagian D: Asam dan Basa dalam Kehidupan Sehari-hari */}
            <div className="intro-everyday-section">
              <div className="section-subheading-box">
                <span className="subheading-tag">Aplikasi Kontekstual</span>
                <h4 className="subheading-title">D. Asam dan Basa dalam Kehidupan Sehari-hari</h4>
                <p className="subheading-desc">
                  Zat asam dan basa sangat dekat dengan aktivitas harian siswa, mulai dari bahan makanan bergizi hingga produk perawatan dan kesehatan <Citation source="libretexts" />:
                </p>
              </div>

              <div className="everyday-grid">
                {/* Asam 1 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🍋</div>
                  <div className="everyday-content">
                    <span className="everyday-type acid">Asam Alami Buah</span>
                    <h4>Jeruk, Lemon, dan Limau</h4>
                    <p>
                      Mengandung <strong>asam sitrat</strong> dan <strong>asam askorbat (vitamin C)</strong>. Memberikan rasa masam alami yang segar, membantu penyerapan mineral zat besi, serta menjadi antioksidan alami penangkal radikal bebas.
                    </p>
                  </div>
                </div>

                {/* Asam 2 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🥗</div>
                  <div className="everyday-content">
                    <span className="everyday-type acid">Asam Masakan</span>
                    <h4>Cuka Dapur</h4>
                    <p>
                      Merupakan larutan encer <strong>asam asetat (CH₃COOH)</strong> berkadar 4–8%. Berfungsi sebagai penambah cita rasa masam pada acar dan saus, serta menghambat pertumbuhan mikroba pembusuk makanan.
                    </p>
                  </div>
                </div>

                {/* Asam 3 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🥛</div>
                  <div className="everyday-content">
                    <span className="everyday-type acid">Asam Hasil Fermentasi</span>
                    <h4>Yoghurt &amp; Susu Fermentasi</h4>
                    <p>
                      Mengandung <strong>asam laktat</strong> yang diproduksi oleh bakteri asam laktat (seperti <em>Lactobacillus</em>) dari gula laktosa, menghasilkan tekstur kental yang lembut dan rasa asam yang menyegarkan.
                    </p>
                  </div>
                </div>

                {/* Asam 4 */}
                <div className="everyday-card">
                  <div className="everyday-icon">💊</div>
                  <div className="everyday-content">
                    <span className="everyday-type acid">Asam Suplemen Kesehatan</span>
                    <h4>Vitamin C (Asam Askorbat)</h4>
                    <p>
                      Senyawa <strong>asam askorbat (C₆H₈O₆)</strong> murni yang berkhasiat menjaga kesehatan gusi, mempercepat penyembuhan luka, serta merawat elastisitas jaringan kolagen tubuh.
                    </p>
                  </div>
                </div>

                {/* Basa 1 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🧼</div>
                  <div className="everyday-content">
                    <span className="everyday-type base">Basa Pembersih</span>
                    <h4>Air Sabun Mandi &amp; Detergen</h4>
                    <p>
                      Mengandung garam natrium/kalium dari asam lemak yang dihasilkan dari reaksi saponifikasi basa kuat. Bersifat basa (pH 8–10) yang sangat efektif mengemulsi kotoran minyak dan lemak.
                    </p>
                  </div>
                </div>

                {/* Basa 2 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🧁</div>
                  <div className="everyday-content">
                    <span className="everyday-type base">Garam Basa Lemah</span>
                    <h4>Larutan Soda Kue (Baking Soda)</h4>
                    <p>
                      Tersusun atas <strong>natrium bikarbonat (NaHCO₃)</strong>. Larutannya bersifat basa lemah (pH ~8.3), bereaksi dengan asam adonan melepaskan gas CO₂ yang membuat kue mengembang lembut.
                    </p>
                  </div>
                </div>

                {/* Basa 3 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🪟</div>
                  <div className="everyday-content">
                    <span className="everyday-type base">Basa Rumah Tangga</span>
                    <h4>Pembersih Kaca Rumah Tangga</h4>
                    <p>
                      Banyak produk pembersih kaca memanfaatkan larutan <strong>amonia (NH₃)</strong> encer. Karakteristik basanya mampu mengangkat noda minyak dan debu tanpa meninggalkan residu bercak pada kaca.
                    </p>
                  </div>
                </div>

                {/* Basa 4 */}
                <div className="everyday-card">
                  <div className="everyday-icon">🩺</div>
                  <div className="everyday-content">
                    <span className="everyday-type base">Basa Farmasi Medis</span>
                    <h4>Obat Antasida (Pereda Maag)</h4>
                    <p>
                      Mengandung suspensi <strong>magnesium hidroksida [Mg(OH)₂]</strong> dan <strong>aluminium hidroksida [Al(OH)₃]</strong> yang bekerja menetralkan kelebihan asam klorida lambung secara aman.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian E: Cara Mengidentifikasi Asam dan Basa */}
            <div className="intro-identification-section">
              <div className="section-subheading-box">
                <span className="subheading-tag">Metode Pengujian Ilmiah</span>
                <h4 className="subheading-title">E. Cara Mengidentifikasi Larutan Asam dan Basa</h4>
                <p className="subheading-desc">
                  Untuk menentukan sifat asam atau basa suatu larutan secara ilmiah, objektif, dan aman di laboratorium, digunakan berbagai jenis indikator asam-basa <Citation source="purdue" narrative />:
                </p>
              </div>

              <div className="indicator-methods-grid">
                <div className="indicator-method-card">
                  <span className="method-num">01</span>
                  <h5>Kertas Lakmus (Litmus Paper)</h5>
                  <p>
                    Indikator kertas praktis berbahan pigmen lumut kerak (<em>lichen</em>). Terdiri atas <strong>Lakmus Merah</strong> dan <strong>Lakmus Biru</strong>. Sangat cepat untuk menentukan sifat asam, netral, atau basa secara kualitatif.
                  </p>
                </div>

                <div className="indicator-method-card">
                  <span className="method-num">02</span>
                  <h5>Indikator Universal</h5>
                  <p>
                    Kombinasi larutan zat warna sintetis yang memberikan spektrum warna berbeda untuk setiap tingkatan nilai pH (skala 0 sampai 14), memungkinkan penaksiran nilai pH secara semikuantitatif.
                  </p>
                </div>

                <div className="indicator-method-card">
                  <span className="method-num">03</span>
                  <h5>Indikator Alami Tumbuhan</h5>
                  <p>
                    Ekstrak tumbuhan nabati yang memiliki pigmen sensitif terhadap konsentrasi proton, seperti <strong>ekstrak kubis ungu (kol ungu)</strong> kaya <em>antosianin</em> dan <strong>ekstrak kunyit</strong> kaya <em>kurkumin</em>.
                  </p>
                </div>
              </div>

              {/* Tabel Perubahan Warna Indikator */}
              <div className="theory-summary-table-wrap">
                <h5 className="table-caption-small">Tabel Perubahan Warna Indikator pada Larutan Asam, Netral, dan Basa</h5>
                <div className="table-responsive">
                  <table className="chem-table">
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: '28%' }}>Jenis Indikator</th>
                        <th scope="col" style={{ width: '24%' }}>Warna pada Larutan Asam</th>
                        <th scope="col" style={{ width: '24%' }}>Warna pada Larutan Netral</th>
                        <th scope="col" style={{ width: '24%' }}>Warna pada Larutan Basa</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Kertas Lakmus Merah</strong></td>
                        <td><span className="lakmus-pill lakmus-red">Merah</span></td>
                        <td><span className="lakmus-pill lakmus-red">Merah</span></td>
                        <td><span className="lakmus-pill lakmus-blue">Biru</span></td>
                      </tr>
                      <tr>
                        <td><strong>Kertas Lakmus Biru</strong></td>
                        <td><span className="lakmus-pill lakmus-red">Merah</span></td>
                        <td><span className="lakmus-pill lakmus-blue">Biru</span></td>
                        <td><span className="lakmus-pill lakmus-blue">Biru</span></td>
                      </tr>
                      <tr>
                        <td><strong>Indikator Universal</strong></td>
                        <td>Merah, Jingga, Kuning (pH 0–6)</td>
                        <td>Hijau (pH 7)</td>
                        <td>Biru, Nila, Ungu (pH 8–14)</td>
                      </tr>
                      <tr>
                        <td><strong>Ekstrak Kubis Ungu (Kol Ungu)</strong></td>
                        <td>Merah / Merah Muda Terang</td>
                        <td>Ungu Alami</td>
                        <td>Hijau hingga Kuning Pucat</td>
                      </tr>
                      <tr>
                        <td><strong>Ekstrak Kunyit (Kurkumin)</strong></td>
                        <td>Kuning Cerah</td>
                        <td>Kuning Alami</td>
                        <td>Merah Kecokelatan (Karat)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Kotak Peringatan Keselamatan Laboratorium */}
              <div className="theory-safety-box">
                <div className="safety-box-header">
                  <span className="safety-alert-icon" aria-hidden="true">⚠️</span>
                  <h4 className="safety-title">PERINGATAN KESELAMATAN LABORATORIUM</h4>
                </div>
                <div className="safety-box-content">
                  <p>
                    <strong>DILARANG KERAS MENCICIPI ATAU MENYENTUH ZAT KIMIA LABORATORIUM SECARA LANGSUNG!</strong>
                  </p>
                  <p>
                    Meskipun beberapa asam dan basa yang biasa kita konsumsi (seperti air jeruk, cuka dapur, atau obat maag) aman di dalam makanan, sebagian besar zat asam dan basa yang digunakan dalam laboratorium sains dan industri (seperti asam sulfat pekat <code>H₂SO₄</code>, asam klorida pekat <code>HCl</code>, maupun pelet natrium hidroksida padat <code>NaOH</code>) bersifat <strong>sangat korosif, kaustik agresif, dan beracun</strong>. Kontak langsung pada kulit dapat merusak jaringan sel dalam hitungan detik dan menimbulkan luka bakar kimiawi permanen.
                  </p>
                  <p className="safety-conclusion">
                    Oleh karena itu, pengujian sifat asam-basa harus selalu dilakukan secara objektif menggunakan <strong>indikator ilmiah terstandar</strong> dengan mengenakan alat pelindung diri lengkap (jas laboratorium, kacamata goggle, dan sarung tangan pelindung).
                  </p>
                </div>
              </div>
            </div>

            {/* Bagian F: Hubungan Materi Pengantar dengan Teori Asam-Basa */}
            <div className="intro-bridge-card">
              <div className="bridge-card-header">
                <span className="bridge-badge">Jembatan Menuju Teori Ilmiah</span>
                <h4 className="bridge-title">F. Hubungan Materi Pengantar dengan Teori Asam-Basa</h4>
              </div>
              <div className="bridge-card-body">
                <p>
                  Pengertian umum asam dan basa yang telah kita pelajari di atas memberikan pemahaman empiris yang sangat berguna tentang bagaimana zat asam dan basa berperilaku dalam larutan air. Namun, para ilmuwan kimia menyadari bahwa definisi umum tersebut memiliki keterbatasan yang belum terjawab <Citation source="openstax" narrative />:
                </p>
                <ul className="bridge-questions-list">
                  <li>
                    <em>Mengapa gas amonia (<code>NH₃</code>) bersifat basa padahal strukturnya sama sekali tidak memiliki ion hidroksida (<code>OH⁻</code>)?</em>
                  </li>
                  <li>
                    <em>Dapatkah reaksi asam-basa terjadi di luar pelarut air, misalnya pada fase gas atau pelarut organik non-polar?</em>
                  </li>
                  <li>
                    <em>Mengapa senyawa seperti boron trifluorida (<code>BF₃</code>) mampu bereaksi seperti asam padahal tidak memiliki atom hidrogen sama sekali?</em>
                  </li>
                </ul>
                <p className="bridge-conclusion-text">
                  Keterbatasan inilah yang mendorong para kimiawan merumuskan teori-teori ilmiah yang lebih mendalam:
                </p>
                <div className="bridge-theories-preview">
                  <div className="theory-preview-pill">
                    <span className="preview-num">01</span>
                    <strong>Teori Svante Arrhenius (1884):</strong> Pembentukan ion <code>H⁺</code> dan <code>OH⁻</code> dalam pelarut air.
                  </div>
                  <div className="theory-preview-pill">
                    <span className="preview-num">02</span>
                    <strong>Teori Brønsted–Lowry (1923):</strong> Mekanisme transfer proton (donor &amp; akseptor ion <code>H⁺</code>).
                  </div>
                  <div className="theory-preview-pill">
                    <span className="preview-num">03</span>
                    <strong>Teori Gilbert N. Lewis (1923):</strong> Serah-terima pasangan elektron bebas (PEB) pada ikatan kovalen koordinasi.
                  </div>
                </div>
              </div>
            </div>

            {/* Uji Pemahaman Inkuiri Pengantar */}
            <TheoryInquiryBox
              title="Pemantik Pengantar: Identifikasi Sifat Larutan & Ion"
              question={
                <>
                  Di laboratorium kimia, seorang siswa menguji larutan X yang tidak berwarna. Larutan tersebut mengubah kertas lakmus biru menjadi merah, menghasilkan gelembung gas saat direaksikan dengan lempeng seng (Zn), dan meningkatkan konsentrasi ion hidronium (<code>H₃O⁺</code>) dalam air. Berdasarkan karakteristik umum tersebut, zat X tergolong sebagai...
                </>
              }
              options={[
                { key: 'A', text: 'Larutan basa kuat yang melepaskan ion hidroksida.' },
                { key: 'B', text: 'Larutan asam yang meningkatkan ion hidronium.' },
                { key: 'C', text: 'Larutan netral murni yang tidak terionisasi.' },
                { key: 'D', text: 'Larutan garam amfiprotik yang tidak mengubah konsentrasi ion hidronium.' },
                { key: 'E', text: 'Pelarut organik non-polar yang tidak dapat menghantarkan arus listrik.' },
              ]}
              correctKey="B"
              selectedKey={quiz0Selected}
              submittedKey={quiz0Answer}
              isSubmitted={quiz0Submitted}
              onSelect={handleSelectQuiz0}
              onCheck={handleCheckQuiz0}
              onNavigateNext={() => handleNavigateNext('teori')}
              nextLabel="02 • 3 Teori Para Ahli"
              correctExplanation={
                <div>
                  <strong>✓ Analisis Tepat Sekali!</strong> Karakteristik menghasilkan ion <code>H₃O⁺</code>, memerahkan kertas lakmus biru, dan bereaksi dengan logam aktif melepaskan gas hidrogen (<code>H₂↑</code>) merupakan sifat khas dari <strong>larutan asam</strong>.
                </div>
              }
              incorrectExplanation={
                <div>
                  <strong>Petunjuk &amp; Pembahasan Ilmiah:</strong> Perhatikan efek pada lakmus biru yang berubah menjadi merah serta pembentukan ion <code>H₃O⁺</code> dalam air. Karakteristik ini membuktikan bahwa larutan bersifat asam. Jawaban yang tepat adalah <strong>B: Larutan asam yang meningkatkan ion hidronium</strong>.
                </div>
              }
            />

            {/* Tombol Navigasi ke Materi Teori Berikutnya (3 Teori Para Ahli) */}
            <TheoryNextNav
              currentTab="pengantar"
              onNavigateNext={handleNavigateNext}
              onBackToList={handleBackToMaterialList}
              isLocked={!quiz0Submitted}
              lockedMessage="Selesaikan soal pemantik 'Pemantik Pengantar' di atas dan klik 'Cek Jawaban' untuk membuka akses materi 02."
            />
          </div>
        )}

        {/* Tab 2: 3 Teori Para Ahli */}
        {activeTab === 'teori' && (
          <div
            id="tabpanel-teori"
            role="tabpanel"
            aria-labelledby="tab-btn-teori"
            className="theory-panel"
          >
            <div className="theory-cards-grid">
              {/* Arrhenius */}
              <div className="theory-detail-card">
                <div className="theory-card-header">
                  <span className="theory-year">Tahun 1884</span>
                  <h3 className="theory-card-title">Teori Svante Arrhenius</h3>
                  <span className="theory-badge-keyword">Pelarut Air (H₂O)</span>
                </div>
                <div className="theory-card-body">
                  <p className="theory-explanation">
                    Fokus pada ionisasi senyawa dalam pelarut air <Citation />:
                  </p>
                  <div className="theory-definition-box acid-def">
                    <strong>Asam:</strong> Zat yang menghasilkan ion hidrogen (
                    <code>H⁺</code> atau <code>H₃O⁺</code>) dalam air <Citation />.
                    <div className="chem-equation">
                      HCl(aq) → H⁺(aq) + Cl⁻(aq)
                    </div>
                  </div>
                  <div className="theory-definition-box base-def">
                    <strong>Basa:</strong> Zat yang menghasilkan ion hidroksida (
                    <code>OH⁻</code>) dalam air <Citation />.
                    <div className="chem-equation">
                      NaOH(aq) → Na⁺(aq) + OH⁻(aq)
                    </div>
                  </div>
                  <div className="theory-limitation-box">
                    <strong>Kelemahan:</strong> Hanya terbatas pada pelarut air dan tidak
                    dapat menjelaskan mengapa senyawa seperti <code>NH₃</code> (amonia)
                    bersifat basa padahal tidak memiliki gugus hidroksida pada rumusnya <Citation />.
                  </div>
                </div>
              </div>

              {/* Bronsted-Lowry */}
              <div className="theory-detail-card highlight-card">
                <div className="theory-card-header">
                  <span className="theory-year">Tahun 1923</span>
                  <h3 className="theory-card-title">Teori Brønsted–Lowry</h3>
                  <span className="theory-badge-keyword">Transfer Proton (H⁺)</span>
                </div>
                <div className="theory-card-body">
                  <p className="theory-explanation">
                    Mendefinisikan asam-basa berdasarkan serah terima partikel proton (H⁺) <Citation />:
                  </p>
                  <div className="theory-definition-box acid-def">
                    <strong>Asam:</strong> Donor proton (pemberi ion <code>H⁺</code>) <Citation />.
                    <div className="chem-equation">
                      HCl + H₂O ⇌ H₃O⁺ + Cl⁻
                    </div>
                  </div>
                  <div className="theory-definition-box base-def">
                    <strong>Basa:</strong> Akseptor proton (penerima ion <code>H⁺</code>) <Citation />.
                    <div className="chem-equation">
                      NH₃ + H₂O ⇌ NH₄⁺ + OH⁻
                    </div>
                  </div>
                  <div className="theory-conjugate-box">
                    <strong>Pasangan Asam-Basa Konjugasi:</strong>
                    <p>
                      <Citation narrative /> menjelaskan bahwa spesi yang tersisa setelah asam mendonorkan proton adalah{' '}
                      <em>basa konjugasi</em> (contoh: <code>HCl</code> → <code>Cl⁻</code>
                      ). Spesi yang terbentuk setelah basa menerima proton adalah{' '}
                      <em>asam konjugasi</em> (contoh: <code>NH₃</code> → <code>NH₄⁺</code>
                      ).
                    </p>
                  </div>
                </div>
              </div>

              {/* Lewis */}
              <div className="theory-detail-card">
                <div className="theory-card-header">
                  <span className="theory-year">Tahun 1923</span>
                  <h3 className="theory-card-title">Teori Gilbert N. Lewis</h3>
                  <span className="theory-badge-keyword">Pasangan Elektron Bebas</span>
                </div>
                <div className="theory-card-body">
                  <p className="theory-explanation">
                    Teori paling umum yang berfokus pada serah-terima pasangan elektron bebas (PEB) <Citation />:
                  </p>
                  <div className="theory-definition-box acid-def">
                    <strong>Asam Lewis:</strong> Akseptor pasangan elektron (memiliki orbital kosong) <Citation />.
                  </div>
                  <div className="theory-definition-box base-def">
                    <strong>Basa Lewis:</strong> Donor pasangan elektron bebas (memiliki PEB) <Citation />.
                  </div>
                  <div className="chem-equation">
                    NH₃ (donor PEB) + BF₃ (akseptor PEB) → H₃N:BF₃
                  </div>
                  <div className="theory-limitation-box success">
                    <strong>Keunggulan:</strong> Berlaku pada reaksi pembentukan ikatan kovalen
                    koordinasi tanpa melibatkan transfer proton sama sekali, termasuk kompleks ion logam <Citation />.
                  </div>
                </div>
              </div>
            </div>

            {/* Comparison Summary Table */}
            <div className="theory-summary-table-wrap">
              <h4 className="table-caption">Tabel Perbandingan 3 Teori Asam-Basa</h4>
              <div className="table-responsive">
                <table className="chem-table">
                  <thead>
                    <tr>
                      <th scope="col">Teori</th>
                      <th scope="col">Definisi Asam</th>
                      <th scope="col">Definisi Basa</th>
                      <th scope="col">Medium / Pelarut</th>
                      <th scope="col">Contoh Reaksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Arrhenius</strong></td>
                      <td>Pelepas <code>H⁺</code></td>
                      <td>Pelepas <code>OH⁻</code></td>
                      <td>Hanya air (akuos)</td>
                      <td><code>HCl → H⁺ + Cl⁻</code></td>
                    </tr>
                    <tr>
                      <td><strong>Brønsted–Lowry</strong></td>
                      <td>Donor proton (<code>H⁺</code>)</td>
                      <td>Akseptor proton (<code>H⁺</code>)</td>
                      <td>Air & non-air / fase gas</td>
                      <td><code>NH₃ + H₂O ⇌ NH₄⁺ + OH⁻</code></td>
                    </tr>
                    <tr>
                      <td><strong>Lewis</strong></td>
                      <td>Akseptor pasangan elektron</td>
                      <td>Donor pasangan elektron</td>
                      <td>Universal (tanpa batas pelarut)</td>
                      <td><code>NH₃ + BF₃ → F₃B:NH₃</code></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Uji Pemahaman Inkuiri Tab 2 */}
            <TheoryInquiryBox
              title="Pemantik Konsep 1: Donor & Akseptor Proton"
              question={
                <>
                  Dalam reaksi kesetimbangan: <code>CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)</code>,
                  manakah spesi yang bertindak sebagai basa Brønsted–Lowry beserta pasangan asam konjugasinya?
                </>
              }
              options={[
                { key: 'A', text: 'Spesi CH₃COOH bertindak sebagai basa dan CH₃COO⁻ sebagai asam konjugasi.' },
                { key: 'B', text: 'Spesi H₂O bertindak sebagai basa dan H₃O⁺ sebagai asam konjugasi.' },
                { key: 'C', text: 'Spesi CH₃COO⁻ bertindak sebagai basa dan H₂O sebagai asam konjugasi.' },
                { key: 'D', text: 'Spesi H₃O⁺ bertindak sebagai basa dan CH₃COOH sebagai asam konjugasi.' },
                { key: 'E', text: 'Spesi CH₃COOH bertindak sebagai basa dan H₃O⁺ sebagai asam konjugasi.' },
              ]}
              correctKey="B"
              selectedKey={quiz1Selected}
              submittedKey={quiz1Answer}
              isSubmitted={quiz1Submitted}
              onSelect={handleSelectQuiz1}
              onCheck={handleCheckQuiz1}
              onNavigateNext={() => handleNavigateNext('sifat')}
              nextLabel="03 • Sifat Fisis & Kimia"
              correctExplanation={
                <div>
                  <strong>✓ Tepat Sekali!</strong> Molekul air (<code>H₂O</code>) menerima satu proton <code>H⁺</code> dari asam asetat sehingga bertindak sebagai basa Brønsted–Lowry (akseptor proton). Spesi <code>H₃O⁺</code> yang terbentuk setelah menerima proton merupakan pasangan asam konjugasinya.
                </div>
              }
              incorrectExplanation={
                <div>
                  <strong>Petunjuk &amp; Pembahasan Ilmiah:</strong> Perhatikan arah transfer proton. <code>CH₃COOH</code> melepaskan <code>H⁺</code> (donor proton = asam), sedangkan <code>H₂O</code> menerima <code>H⁺</code> tersebut (akseptor proton = basa). Jawaban yang tepat adalah <strong>B: Spesi H₂O bertindak sebagai basa dan H₃O⁺ sebagai asam konjugasi</strong>.
                </div>
              }
            />

            {/* Tombol Navigasi ke Materi Teori Berikutnya */}
            <TheoryNextNav
              currentTab="teori"
              onNavigateNext={handleNavigateNext}
              onBackToList={handleBackToMaterialList}
              isLocked={!quiz1Submitted}
              lockedMessage="Selesaikan soal pemantik 'Pemantik Konsep 1' di atas dan klik 'Cek Jawaban' untuk membuka akses materi 03."
            />
          </div>
        )}

        {/* Tab 2: Sifat Fisis & Kimia */}
        {activeTab === 'sifat' && (
          <div
            id="tabpanel-sifat"
            role="tabpanel"
            aria-labelledby="tab-btn-sifat"
            className="theory-panel"
          >
            <div className="properties-dual-grid">
              {/* Asam Properties */}
              <div className="property-column acid-prop">
                <div className="property-badge-header">
                  <span className="prop-icon">🍋</span>
                  <h3>Karakteristik Larutan Asam</h3>
                </div>
                <ul className="prop-list">
                  <li className="prop-item">
                    <strong>Rasa:</strong> Masam / asam khas (hanya diuji pada bahan makanan, jangan cicipi bahan kimia laboratorium!).
                  </li>
                  <li className="prop-item">
                    <strong>Daya Hantar Listrik:</strong> Merupakan larutan elektrolit karena menghasilkan ion-ion bebas (<code>H⁺</code> dan anion) yang mampu menghantarkan arus listrik <Citation />.
                  </li>
                  <li className="prop-item">
                    <strong>Reaksi dengan Kertas Lakmus:</strong> Memerahkan kertas lakmus biru, dan mempertahankan warna merah pada lakmus merah <Citation />.
                  </li>
                  <li className="prop-item">
                    <strong>Reaksi dengan Logam Aktif:</strong> Bersifat korosif terhadap logam aktif (Zn, Mg, Fe) dan menghasilkan gelembung gas hidrogen <Citation />:
                    <div className="chem-equation-small">Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑</div>
                  </li>
                  <li className="prop-item">
                    <strong>Reaksi dengan Garam Karbonat:</strong> Bereaksi dengan batu kapur atau soda kue menghasilkan buih gas karbon dioksida <Citation />:
                    <div className="chem-equation-small">CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g)↑</div>
                  </li>
                </ul>
              </div>

              {/* Basa Properties */}
              <div className="property-column base-prop">
                <div className="property-badge-header">
                  <span className="prop-icon">🧼</span>
                  <h3>Karakteristik Larutan Basa</h3>
                </div>
                <ul className="prop-list">
                  <li className="prop-item">
                    <strong>Rasa &amp; Tekstur:</strong> Terasa pahit di lidah dan licin jika disentuh dengan jari (akibat reaksi saponifikasi dengan minyak alami pada kulit) <Citation />.
                  </li>
                  <li className="prop-item">
                    <strong>Daya Hantar Listrik:</strong> Larutan elektrolit kuat maupun lemah melalui ion <code>OH⁻</code> dan kation logam pendukung yang bergerak bebas <Citation />.
                  </li>
                  <li className="prop-item">
                    <strong>Reaksi dengan Kertas Lakmus:</strong> Membirukan kertas lakmus merah, dan mempertahankan warna biru pada lakmus biru <Citation />.
                  </li>
                  <li className="prop-item">
                    <strong>Sifat Kaustik:</strong> Bersifat merusak jaringan organik dan protein (dapat menimbulkan luka bakar kimia jika konsentrasi pekat).
                  </li>
                  <li className="prop-item">
                    <strong>Pelarut Lemak &amp; Minyak:</strong> Sangat efektif mengemulsi kotoran berbasis lemak dan minyak, sehingga banyak digunakan sebagai formula sabun dan detergen pembersih.
                  </li>
                </ul>
              </div>
            </div>

            {/* Uji Pemahaman Inkuiri Tab 3 */}
            <TheoryInquiryBox
              title="Pemantik Konsep 2: Daya Hantar & Derajat Ionisasi"
              question={
                <>
                  Larutan HCl 0.1 M dan larutan CH₃COOH 0.1 M sama-sama bersifat asam dan memiliki molaritas yang identik. Namun, mengapa lampu alat uji elektrolit menyala jauh lebih terang pada larutan HCl dibanding CH₃COOH?
                </>
              }
              options={[
                { key: 'A', text: 'Larutan HCl terionisasi sempurna menghasilkan kerapatan ion bebas yang jauh lebih tinggi.' },
                { key: 'B', text: 'Larutan HCl memiliki massa molekul relatif yang lebih besar dalam mengalirkan arus listrik.' },
                { key: 'C', text: 'Larutan HCl mengandung atom klorida yang mampu menyerap energi listrik dari kedua elektrode.' },
                { key: 'D', text: 'Larutan HCl memiliki viskositas pelarut yang lebih rendah sehingga ion bergerak tanpa hambatan.' },
                { key: 'E', text: 'Larutan HCl memiliki ikatan hidrogen intermolekuler yang lebih kuat dibanding molekul asam asetat.' },
              ]}
              correctKey="A"
              selectedKey={quiz2Selected}
              submittedKey={quiz2Answer}
              isSubmitted={quiz2Submitted}
              onSelect={handleSelectQuiz2}
              onCheck={handleCheckQuiz2}
              onNavigateNext={() => handleNavigateNext('kehidupan')}
              nextLabel="04 • Aplikasi Sehari-hari"
              correctExplanation={
                <div>
                  <strong>✓ Analisis Tepat!</strong> HCl adalah asam kuat yang terurai 100% menjadi ion-ion bebas (<code>H⁺</code> dan <code>Cl⁻</code>). Semakin rapat muatan ion bebas per satuan volume, semakin tinggi konduktivitas listrik larutan. Asam asetat hanya terionisasi sekitar 1%, sehingga ion penghantar listriknya sedikit.
                </div>
              }
              incorrectExplanation={
                <div>
                  <strong>Petunjuk &amp; Pembahasan Ilmiah:</strong> Daya hantar listrik larutan ditentukan oleh konsentrasi ion bebas yang bergerak di dalam larutan, bukan oleh massa molar molekul atau viskositas. Jawaban yang tepat adalah <strong>A: Larutan HCl terionisasi sempurna menghasilkan kerapatan ion bebas yang jauh lebih tinggi</strong>.
                </div>
              }
            />

            {/* Tombol Navigasi ke Materi Teori Berikutnya */}
            <TheoryNextNav
              currentTab="sifat"
              onNavigateNext={handleNavigateNext}
              onBackToList={handleBackToMaterialList}
              isLocked={!quiz2Submitted}
              lockedMessage="Selesaikan soal pemantik 'Pemantik Konsep 2' di atas dan klik 'Cek Jawaban' untuk membuka akses materi 04."
            />
          </div>
        )}

        {/* Tab 3: Aplikasi Sehari-hari */}
        {activeTab === 'kehidupan' && (
          <div
            id="tabpanel-kehidupan"
            role="tabpanel"
            aria-labelledby="tab-btn-kehidupan"
            className="theory-panel"
          >
            <p className="tab-intro-text">
              Senyawa asam dan basa bukan sekadar rumus di papan tulis laboratorium; keduanya menjaga
              keseimbangan fisiologis tubuh manusia, memfasilitasi kebersihan rumah tangga, dan menggerakkan industri pangan.
            </p>

            <div className="everyday-grid">
              <div className="everyday-card">
                <div className="everyday-icon everyday-icon-svg" title="Organ Lambung Manusia (Lambung & Asam Klorida HCl)">
                  <img
                    src="/illustrations/lambung-human-stomach.svg"
                    alt="Ilustrasi Organ Lambung Manusia Pencerna Makanan"
                    className="stomach-img-icon"
                    width="40"
                    height="40"
                    loading="lazy"
                  />
                </div>
                <div className="everyday-content">
                  <span className="everyday-type acid">Asam Mineral Kuat</span>
                  <h4>Asam Klorida (HCl) di Lambung</h4>
                  <p>
                    Lambung manusia memproduksi cairan HCl berkadar pH 1.0–2.0 untuk mengaktifkan enzim
                    pepsinogen menjadi pepsin aktif pencerna protein, sekaligus membunuh mikroba patogen.
                  </p>
                </div>
              </div>

              <div className="everyday-card">
                <div className="everyday-icon">🥗</div>
                <div className="everyday-content">
                  <span className="everyday-type acid">Asam Organik Lemah</span>
                  <h4>Asam Asetat (CH₃COOH) dalam Cuka</h4>
                  <p>
                    Cuka dapur mengandung asam asetat berkonsentrasi sekitar 4–8%. Berfungsi sebagai
                    penyedap makanan, penstabil rasa acar, serta pengawet alami bahan pangan.
                  </p>
                </div>
              </div>

              <div className="everyday-card">
                <div className="everyday-icon">🍊</div>
                <div className="everyday-content">
                  <span className="everyday-type acid">Asam Triprotik Alami</span>
                  <h4>Asam Sitrat & Vitamin C (Asam Askorbat)</h4>
                  <p>
                    Melimpah pada buah jeruk dan lemon. Berfungsi sebagai antioksidan alami pencegah
                    radikal bebas, peningkat penyerapan zat besi, serta bahan pembuat minuman penyegar.
                  </p>
                </div>
              </div>

              <div className="everyday-card">
                <div className="everyday-icon">💊</div>
                <div className="everyday-content">
                  <span className="everyday-type base">Basa Sukar Larut</span>
                  <h4>Antasida (Mg(OH)₂ & Al(OH)₃)</h4>
                  <p>
                    Obat maag bekerja menetralkan kelebihan asam klorida lambung yang memicu nyeri ulu hati.
                    Karena sukar larut, obat ini aman dan tidak mengiritasi dinding lambung.
                  </p>
                </div>
              </div>

              <div className="everyday-card">
                <div className="everyday-icon">🧼</div>
                <div className="everyday-content">
                  <span className="everyday-type base">Basa Kuat Industri</span>
                  <h4>Natrium Hidroksida (NaOH) / Soda Api</h4>
                  <p>
                    Bahan baku utama proses saponifikasi trigliserida (minyak nabati/lemak hewani)
                    menjadi sabun padat, serta pembersih saluran pipa mampet akibat tumpukan lemak.
                  </p>
                </div>
              </div>

              <div className="everyday-card">
                <div className="everyday-icon">🧁</div>
                <div className="everyday-content">
                  <span className="everyday-type base">Garam Basa Lemah</span>
                  <h4>Natrium Bikarbonat (NaHCO₃)</h4>
                  <p>
                    Dikenal sebagai soda kue. Saat dipanaskan atau bereaksi dengan bahan asam adonan
                    roti, akan melepaskan gas CO₂ yang membuat tekstur kue mengembang empuk.
                  </p>
                </div>
              </div>
            </div>

            {/* Uji Pemahaman Inkuiri Tab 4 */}
            <TheoryInquiryBox
              title="Pemantik Konsep 3: Mengapa Antasida Menggunakan Mg(OH)₂?"
              question={
                <>
                  Baik NaOH maupun Mg(OH)₂ sama-sama merupakan basa. Mengapa formulasi obat sakit maag menggunakan Mg(OH)₂ yang sukar larut, bukan larutan NaOH?
                </>
              }
              options={[
                { key: 'A', text: 'Senyawa Mg(OH)₂ sukar larut sehingga bekerja aman tanpa sifat kaustik yang merusak mukosa lambung.' },
                { key: 'B', text: 'Senyawa Mg(OH)₂ bereaksi jauh lebih lambat sehingga tidak menghasilkan senyawa garam di lambung.' },
                { key: 'C', text: 'Senyawa Mg(OH)₂ memiliki pH netral sehingga tidak mempengaruhi fungsi kerja enzim pencernaan.' },
                { key: 'D', text: 'Senyawa Mg(OH)₂ melepaskan gas hidrogen saat bereaksi dengan asam klorida lambung.' },
                { key: 'E', text: 'Senyawa Mg(OH)₂ memiliki kelarutan yang sangat tinggi sehingga langsung diserap dinding usus halus.' },
              ]}
              correctKey="A"
              selectedKey={quiz3Selected}
              submittedKey={quiz3Answer}
              isSubmitted={quiz3Submitted}
              onSelect={handleSelectQuiz3}
              onCheck={handleCheckQuiz3}
              onNavigateNext={() => handleNavigateNext('netralisasi')}
              nextLabel="05 • Reaksi Netralisasi"
              correctExplanation={
                <div>
                  <strong>✓ Tepat Sekali!</strong> NaOH adalah basa kuat yang sangat mudah larut dan bersifat kaustik ekstrem sehingga dapat merusak mukosa lambung dan memicu perforasi lambung. Sebaliknya, Mg(OH)₂ berupa suspensi basa sukar larut yang bertindak sebagai penyangga (<em>buffer-like action</em>), aman dan bertahap bereaksi hanya saat ada kelebihan asam klorida lambung.
                </div>
              }
              incorrectExplanation={
                <div>
                  <strong>Petunjuk &amp; Pembahasan Ilmiah:</strong> NaOH bereaksi sangat cepat dan melepaskan panas tinggi serta bersifat kaustik korosif yang merusak mukosa lambung. Pilihan yang aman bagi lambung adalah Mg(OH)₂ karena sifatnya yang sukar larut sehingga melepaskan ion hidroksida secara terkontrol tanpa merusak lambung. Jawaban yang tepat adalah <strong>A: Senyawa Mg(OH)₂ sukar larut sehingga bekerja aman tanpa sifat kaustik yang merusak mukosa lambung</strong>.
                </div>
              }
            />

            {/* Tombol Navigasi ke Materi Teori Berikutnya */}
            <TheoryNextNav
              currentTab="kehidupan"
              onNavigateNext={handleNavigateNext}
              onBackToList={handleBackToMaterialList}
              isLocked={!quiz3Submitted}
              lockedMessage="Selesaikan soal pemantik 'Pemantik Konsep 3' di atas dan klik 'Cek Jawaban' untuk membuka akses materi 05."
            />
          </div>
        )}

        {/* Tab 4: Reaksi Netralisasi */}
        {activeTab === 'netralisasi' && (
          <div
            id="tabpanel-netralisasi"
            role="tabpanel"
            aria-labelledby="tab-btn-netralisasi"
            className="theory-panel"
          >
            <div className="neutralization-hero-card">
              <div className="neutralization-formula-badge">
                Asam + Basa → Garam + Air
              </div>
              <h3 className="neutralization-title">
                Mekanisme Reaksi Netralisasi (Penetralan)
              </h3>
              <p className="neutralization-text">
                <Citation narrative /> menjelaskan bahwa reaksi netralisasi antara asam dan basa pada dasarnya merupakan reaksi penggabungan ion hidrogen (<code>H⁺</code>)
                dengan ion hidroksida (<code>OH⁻</code>) yang membentuk molekul air netral (<code>H₂O</code>).
              </p>

              <div className="equation-steps-box">
                <div className="eq-step">
                  <span className="eq-label">Persamaan Molekuler:</span>
                  <code>HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)</code>
                </div>
                <div className="eq-step">
                  <span className="eq-label">Persamaan Ion Lengkap:</span>
                  <code>H⁺(aq) + Cl⁻(aq) + Na⁺(aq) + OH⁻(aq) → Na⁺(aq) + Cl⁻(aq) + H₂O(l)</code>
                </div>
                <div className="eq-step highlight">
                  <span className="eq-label">Persamaan Ion Bersih (Net Ionic):</span>
                  <code>H⁺(aq) + OH⁻(aq) → H₂O(l) &nbsp; (ΔH = -57.1 kJ/mol)</code> <Citation />
                </div>
              </div>

              <div className="neutralization-examples-grid">
                <div className="neutral-case">
                  <span className="case-tag">Kasus Pertanian</span>
                  <h4>Pengapuran Tanah Masam (Kalsium Karbonat)</h4>
                  <p>
                    Lahan gambut atau tanah pertanian masam (pH &lt; 5) dinetralkan dengan menaburkan kalsium karbonat (<code>CaCO₃</code> / kapur pertanian / dolomit) agar unsur hara fosfor dan nitrogen dapat diserap akar tanaman: <code>CaCO₃(s) + 2H⁺(aq) → Ca²⁺(aq) + H₂O(l) + CO₂(g)</code>.
                  </p>
                </div>

                <div className="neutral-case">
                  <span className="case-tag">Kesehatan Medis</span>
                  <h4>Penetralan Asam Lambung oleh Antasida</h4>
                  <p>
                    Kelebihan asam klorida (<code>HCl</code>) pada lambung penderita maag dinetralkan secara aman oleh magnesium hidroksida (<code>Mg(OH)₂</code>) membentuk garam magnesium klorida dan air: <code>Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l)</code>.
                  </p>
                </div>

                <div className="neutral-case">
                  <span className="case-tag">Analisis Laboratorium</span>
                  <h4>Titrasi Asam-Basa</h4>
                  <p>
                    Metode volumetri kuantitatif untuk menentukan konsentrasi larutan asam atau basa yang belum diketahui dengan meneteskan titran secara bertahap hingga mencapai <em>titik ekivalen</em> <Citation />.
                  </p>
                </div>
              </div>
            </div>

            {/* Uji Pemahaman Inkuiri Tab 5 */}
            <TheoryInquiryBox
              title="Pemantik Konsep 4: Hakikat Reaksi Penetralan"
              question={
                <>
                  Pada reaksi antara asam nitrat (HNO₃) dan kalium hidroksida (KOH), persamaan reaksi ion bersih (<em>net ionic equation</em>) yang menggambarkan proses kimia yang sesungguhnya terjadi adalah...
                </>
              }
              options={[
                { key: 'A', text: 'Reaksi ion bersih adalah K⁺(aq) + NO₃⁻(aq) → KNO₃(aq).' },
                { key: 'B', text: 'Reaksi ion bersih adalah H⁺(aq) + OH⁻(aq) → H₂O(l).' },
                { key: 'C', text: 'Reaksi ion bersih adalah K⁺(aq) + OH⁻(aq) → KOH(aq).' },
                { key: 'D', text: 'Reaksi ion bersih adalah HNO₃(aq) + KOH(aq) → KNO₃(s) + H₂O(l).' },
                { key: 'E', text: 'Reaksi ion bersih adalah H⁺(aq) + NO₃⁻(aq) + K⁺(aq) + OH⁻(aq) → K⁺(aq) + NO₃⁻(aq) + H₂O(l).' },
              ]}
              correctKey="B"
              selectedKey={quiz4Selected}
              submittedKey={quiz4Answer}
              isSubmitted={quiz4Submitted}
              onSelect={handleSelectQuiz4}
              onCheck={handleCheckQuiz4}
              onNavigateNext={handleBackToMaterialList}
              nextLabel="Selesai & Kembali ke Pengantar"
              isLastTab={true}
              correctExplanation={
                <div>
                  <strong>✓ Sempurna!</strong> Ion <code>K⁺</code> dan <code>NO₃⁻</code> hanyalah ion penonton (<em>spectator ions</em>) yang tetap terlarut bebas dan tidak mengalami perubahan kimia sejati. Hakikat reaksi penetralan asam-basa kuat adalah pembentukan molekul air netral dari ion <code>H⁺</code> dan <code>OH⁻</code>: <code>H⁺(aq) + OH⁻(aq) → H₂O(l)</code>.
                </div>
              }
              incorrectExplanation={
                <div>
                  <strong>Petunjuk &amp; Pembahasan Ilmiah:</strong> Garam KNO₃ tetap terurai sebagai ion-ion bebas dalam air dan tidak mengendap. Inti reaksi netralisasi sesungguhnya hanyalah penggabungan ion hidrogen dan hidroksida membentuk molekul air netral. Jawaban yang tepat adalah <strong>B: Reaksi ion bersih adalah H⁺(aq) + OH⁻(aq) → H₂O(l)</strong>.
                </div>
              }
            />

            {/* Tombol Navigasi ke Materi Teori Berikutnya (Materi Terakhir: Kembali ke Daftar Materi) */}
            <TheoryNextNav
              currentTab="netralisasi"
              onNavigateNext={handleNavigateNext}
              onBackToList={handleBackToMaterialList}
              isLocked={!quiz4Submitted}
              lockedMessage="Selesaikan soal pemantik 'Pemantik Konsep 4' di atas dan klik 'Cek Jawaban' untuk menyelesaikan seluruh materi teori."
            />
          </div>
        )}
      </div>

      {/* Bagian Sumber Referensi Akademik Modul 1 */}
      <AcademicReference
        topic="Modul 1: Pengantar Asam-Basa Umum, 3 Teori Para Ahli, Sifat Larutan, dan Netralisasi"
        relevantConcepts={[
          'Pengertian Asam Umum: pembentukan dan peningkatan ion hidronium (H₃O⁺) dalam larutan air',
          'Pengertian Basa Umum: peningkatan ion hidroksida (OH⁻) dan kemampuan menerima proton (H⁺)',
          'Karakteristik komparatif larutan asam, netral, dan basa serta konsep pH standar pada 25°C',
          'Aplikasi kontekstual zat asam dan basa dalam kehidupan sehari-hari (makanan, pembersih, dan farmasi)',
          'Metode identifikasi ilmiah menggunakan kertas lakmus, indikator universal, dan ekstrak alami (kubis ungu & kunyit)',
          'Protokol keselamatan laboratorium: larangan mencicipi dan menyentuh zat kimia secara langsung',
          'Definisi Asam-Basa Arrhenius: pembentukan ion H⁺ (H₃O⁺) dan OH⁻ dalam pelarut air',
          'Definisi Asam-Basa Brønsted–Lowry: mekanisme donor dan akseptor proton serta pasangan asam-basa konjugasi',
          'Definisi Asam-Basa Lewis: akseptor dan donor pasangan elektron bebas (PEB) pada ikatan kovalen koordinasi',
          'Karakteristik larutan elektrolit asam dan basa serta daya hantar listrik ionik',
          'Reaksi asam dengan logam aktif menghasilkan gas hidrogen (H₂)',
          'Reaksi asam dengan garam karbonat menghasilkan gas karbon dioksida (CO₂)',
          'Mekanisme reaksi netralisasi dan perumusan persamaan reaksi ion bersih (H⁺ + OH⁻ → H₂O)',
          'Prinsip titrasi volumetri asam-basa dan penentuan titik ekivalen',
        ]}
        boundaryNotes="Aplikasi kontekstual praktis (seperti pengapuran tanah masam dan reaksi netralisasi antasida) serta identifikasi indikator alami merupakan pengayaan berbasis prinsip asam-basa."
      />
    </section>
  )
}
