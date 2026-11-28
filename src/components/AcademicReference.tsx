export interface CitationProps {
  source?: 'chang' | 'openstax' | 'purdue' | 'libretexts'
  narrative?: boolean
}

export function Citation({ source = 'chang', narrative = false }: CitationProps) {
  if (source === 'openstax') {
    if (narrative) {
      return (
        <a
          href="https://openstax.org/books/chemistry/pages/14-1-bronsted-lowry-acids-and-bases"
          target="_blank"
          rel="noopener noreferrer"
          className="citation-narrative citation-link"
          title="Flowers, P., et al. (2019). Chemistry 2e: Brønsted-Lowry Acids and Bases. OpenStax, Rice University."
        >
          OpenStax (2019)
        </a>
      )
    }
    return (
      <a
        href="https://openstax.org/books/chemistry/pages/14-1-bronsted-lowry-acids-and-bases"
        target="_blank"
        rel="noopener noreferrer"
        className="citation-tag citation-link"
        title="Flowers, P., et al. (2019). Chemistry 2e: Brønsted-Lowry Acids and Bases. OpenStax, Rice University."
      >
        (OpenStax, 2019)
      </a>
    )
  }

  if (source === 'purdue') {
    if (narrative) {
      return (
        <a
          href="https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch11/acidbase.php"
          target="_blank"
          rel="noopener noreferrer"
          className="citation-narrative citation-link"
          title="Division of Chemical Education, Purdue University. Acid-Base Chemistry: An Overview of Acids, Bases, and Indicators."
        >
          Purdue University
        </a>
      )
    }
    return (
      <a
        href="https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch11/acidbase.php"
        target="_blank"
        rel="noopener noreferrer"
        className="citation-tag citation-link"
        title="Division of Chemical Education, Purdue University. Acid-Base Chemistry: An Overview of Acids, Bases, and Indicators."
      >
        (Purdue University)
      </a>
    )
  }

  if (source === 'libretexts') {
    if (narrative) {
      return (
        <a
          href="https://chem.libretexts.org/Bookshelves/General_Chemistry"
          target="_blank"
          rel="noopener noreferrer"
          className="citation-narrative citation-link"
          title="Chemistry LibreTexts. General Chemistry: Classification and Properties of Acids and Bases."
        >
          Chemistry LibreTexts
        </a>
      )
    }
    return (
      <a
        href="https://chem.libretexts.org/Bookshelves/General_Chemistry"
        target="_blank"
        rel="noopener noreferrer"
        className="citation-tag citation-link"
        title="Chemistry LibreTexts. General Chemistry: Classification and Properties of Acids and Bases."
      >
        (Chemistry LibreTexts)
      </a>
    )
  }

  // Default: Chang (2004)
  if (narrative) {
    return (
      <span
        className="citation-narrative"
        title="Chang, R. (2004). Kimia dasar: Konsep-konsep inti (Edisi ke-3, Jilid 2). Erlangga."
      >
        Chang (2004)
      </span>
    )
  }
  return (
    <cite
      className="citation-tag"
      title="Chang, R. (2004). Kimia dasar: Konsep-konsep inti (Edisi ke-3, Jilid 2). Erlangga."
    >
      (Chang, 2004)
    </cite>
  )
}

interface AcademicReferenceProps {
  topic?: string
  relevantConcepts?: string[]
  boundaryNotes?: string
}

export function AcademicReference({
  topic = 'Konsep Asam dan Basa',
  relevantConcepts,
  boundaryNotes,
}: AcademicReferenceProps) {
  return (
    <div className="academic-ref-container" aria-label="Bagian Sumber Referensi Akademik">
      <div className="academic-ref-card">
        <div className="academic-ref-header">
          <div className="academic-ref-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10" />
              <path d="M6 10h10" />
              <path d="M6 14h6" />
            </svg>
          </div>
          <div className="academic-ref-header-text">
            <div className="academic-ref-badge-row">
              <span className="academic-ref-badge">Sumber Referensi Akademik Terverifikasi</span>
              <span className="academic-ref-style-badge">Format APA Edisi ke-7</span>
            </div>
            <h3 className="academic-ref-title">Daftar Pustaka &amp; Rujukan Materi</h3>
            <p className="academic-ref-subtitle">
              Materi pada bagian <strong>{topic}</strong> disusun dan diverifikasi berdasarkan buku teks kimia akademik serta portal edukasi sains internasional berikut:
            </p>
          </div>
        </div>

        {/* Daftar 4 Sumber Rujukan Akademik Lengkap */}
        <div className="academic-ref-entries-list">
          {/* Rujukan 1: Raymond Chang */}
          <div className="academic-ref-entry-box">
            <div className="academic-ref-entry">
              <p className="academic-ref-apa-text">
                Chang, R. (2004). <em>Kimia dasar: Konsep-konsep inti</em> (Edisi ke-3, Jilid 2). Penerbit Erlangga.
              </p>
            </div>
            <div className="academic-ref-details-grid">
              <div className="ref-detail-item">
                <span className="ref-detail-label">Penulis</span>
                <span className="ref-detail-value">Raymond Chang</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Tahun</span>
                <span className="ref-detail-value">2004</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Tipe Sumber</span>
                <span className="ref-detail-value">Buku Teks Kimia Universitas (Jilid 2)</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Penerbit</span>
                <span className="ref-detail-value">Erlangga (Jakarta)</span>
              </div>
            </div>
          </div>

          {/* Rujukan 2: OpenStax Chemistry */}
          <div className="academic-ref-entry-box">
            <div className="academic-ref-entry">
              <p className="academic-ref-apa-text">
                Flowers, P., Theopold, K., Langley, R., &amp; Robinson, W. R. (2019). <em>Chemistry 2e: Brønsted-Lowry Acids and Bases</em>. OpenStax, Rice University.{' '}
                <a
                  href="https://openstax.org/books/chemistry/pages/14-1-bronsted-lowry-acids-and-bases"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="academic-ref-external-link"
                >
                  https://openstax.org/books/chemistry/pages/14-1-bronsted-lowry-acids-and-bases ↗
                </a>
              </p>
            </div>
            <div className="academic-ref-details-grid">
              <div className="ref-detail-item">
                <span className="ref-detail-label">Penulis</span>
                <span className="ref-detail-value">Paul Flowers, et al.</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Tahun</span>
                <span className="ref-detail-value">2019</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Institusi</span>
                <span className="ref-detail-value">OpenStax, Rice University</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Akses Online</span>
                <span className="ref-detail-value">Buku Teks Terbuka Terverifikasi</span>
              </div>
            </div>
          </div>

          {/* Rujukan 3: Purdue University */}
          <div className="academic-ref-entry-box">
            <div className="academic-ref-entry">
              <p className="academic-ref-apa-text">
                Division of Chemical Education, Department of Chemistry, Purdue University. <em>Acid-Base Chemistry: An Overview of Acids, Bases, and Indicators</em>. Bodner Research Web.{' '}
                <a
                  href="https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch11/acidbase.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="academic-ref-external-link"
                >
                  https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch11/acidbase.php ↗
                </a>
              </p>
            </div>
            <div className="academic-ref-details-grid">
              <div className="ref-detail-item">
                <span className="ref-detail-label">Institusi</span>
                <span className="ref-detail-value">Purdue University Chemical Education</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Topik</span>
                <span className="ref-detail-value">Acid-Base Overview &amp; Indicator Behavior</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Tipe Sumber</span>
                <span className="ref-detail-value">Sumber Pendidikan Kimia Resmi Universitas</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Status Akses</span>
                <span className="ref-detail-value">Tersedia Publik (Diverifikasi)</span>
              </div>
            </div>
          </div>

          {/* Rujukan 4: Chemistry LibreTexts */}
          <div className="academic-ref-entry-box">
            <div className="academic-ref-entry">
              <p className="academic-ref-apa-text">
                LibreTexts Chemistry. <em>General Chemistry: Classification and Properties of Acids and Bases</em>. UC Davis &amp; MindTouch Platform.{' '}
                <a
                  href="https://chem.libretexts.org/Bookshelves/General_Chemistry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="academic-ref-external-link"
                >
                  https://chem.libretexts.org/Bookshelves/General_Chemistry ↗
                </a>
              </p>
            </div>
            <div className="academic-ref-details-grid">
              <div className="ref-detail-item">
                <span className="ref-detail-label">Organisasi</span>
                <span className="ref-detail-value">LibreTexts / UC Davis</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Koleksi</span>
                <span className="ref-detail-value">General Chemistry Bookshelf</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Cakupan</span>
                <span className="ref-detail-value">Definisi Empiris, Karakteristik pH, dan Indikator</span>
              </div>
              <div className="ref-detail-item">
                <span className="ref-detail-label">Status Lisensi</span>
                <span className="ref-detail-value">Open Educational Resource (OER)</span>
              </div>
            </div>
          </div>
        </div>

        {relevantConcepts && relevantConcepts.length > 0 && (
          <div className="academic-ref-scope-box">
            <h4 className="ref-scope-title">
              <span className="scope-bullet">📌</span> Cakupan Konsep yang Dirujuk dari Sumber-Sumber Ini:
            </h4>
            <ul className="ref-scope-list">
              {relevantConcepts.map((concept, idx) => (
                <li key={idx} className="ref-scope-item">
                  {concept}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="academic-ref-disclaimer">
          <div className="ref-disclaimer-header">
            <span className="ref-disclaimer-icon" aria-hidden="true">ℹ️</span>
            <strong>Integritas &amp; Batasan Verifikasi Akademik:</strong>
          </div>
          <p className="ref-disclaimer-text">
            Sitasi dalam teks mengikuti kaidah APA Edisi ke-7 dengan menyertakan nama institusi/penulis dan tahun terbit (contoh: <code>(OpenStax, 2019)</code>, <code>(Purdue University)</code>, <code>(Chemistry LibreTexts)</code>, atau <code>(Chang, 2004)</code>).
            Setiap rujukan web terhubung langsung ke halaman sumber ilmiah asli yang dapat diverifikasi secara daring.
            {boundaryNotes && (
              <span className="ref-custom-boundary"> {boundaryNotes}</span>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

