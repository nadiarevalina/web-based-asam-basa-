import type { Module1QuizQuestion } from '../types/quiz'

/**
 * Bank Data 10 Butir Soal Kuis Modul 1 (Mengenal Asam dan Basa)
 * Sesuai Taksonomi Bloom Revisi:
 * - C3 (Mengaplikasikan) : 3 Soal (Nomor 1, 2, 3)
 * - C4 (Menganalisis)    : 4 Soal (Nomor 4, 5, 6, 7)
 * - C5 (Mengevaluasi)    : 3 Soal (Nomor 8, 9, 10)
 *
 * Masing-masing butir soal memiliki lima pilihan jawaban (A–E),
 * stimulus kontekstual/ilmiah, pembahasan mendalam, alasan jawaban benar,
 * dan penjelasan mengapa opsi lainnya tidak tepat.
 */
export const MODULE_1_HOTS_QUESTIONS: Module1QuizQuestion[] = [
  {
    id: 1,
    questionNumber: 1,
    topic: 'Teori Brønsted–Lowry & Pasangan Konjugasi',
    cognitiveLevel: 'C3',
    cognitiveLabel: 'C3 — Mengaplikasikan',
    indicator:
      'Mengaplikasikan konsep donor-akseptor proton Brønsted–Lowry untuk menentukan pasangan asam-basa konjugasi pada reaksi transfer proton dalam medium non-akuos.',
    stimulus:
      'Pelarutan gas hidrogen fluorida ke dalam pelarut asam sulfat murni berlangsung menurut persamaan reaksi kesetimbangan berikut:\nHF(l) + H₂SO₄(l) ⇌ H₂F⁺(solv) + HSO₄⁻(solv)',
    question:
      'Berdasarkan reaksi kesetimbangan tersebut, spesi yang bertindak sebagai basa Brønsted–Lowry beserta pasangan asam konjugasinya secara berturut-turut adalah...',
    options: [
      {
        key: 'A',
        text: 'Spesi H₂SO₄ bertindak sebagai basa dan HSO₄⁻ sebagai asam konjugasi.',
      },
      {
        key: 'B',
        text: 'Spesi HF bertindak sebagai basa dan H₂F⁺ sebagai asam konjugasi.',
      },
      {
        key: 'C',
        text: 'Spesi HF bertindak sebagai basa dan HSO₄⁻ sebagai asam konjugasi.',
      },
      {
        key: 'D',
        text: 'Spesi H₂SO₄ bertindak sebagai basa dan H₂F⁺ sebagai asam konjugasi.',
      },
      {
        key: 'E',
        text: 'Spesi H₂F⁺ bertindak sebagai basa dan HF sebagai asam konjugasi.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Menurut konsep Brønsted–Lowry (1923), basa adalah akseptor (penerima) proton H⁺, sedangkan asam adalah donor (pemberi) proton H⁺. Dalam reaksi di atas, molekul HF bertindak sebagai basa karena menerima satu ion H⁺ dari H₂SO₄, membentuk kation H₂F⁺ yang berperan sebagai asam konjugasinya.',
    correctReason:
      'HF menerima proton H⁺ dari H₂SO₄ sehingga bertindak sebagai basa Brønsted–Lowry. Spesi H₂F⁺ yang terbentuk setelah penerimaan proton tersebut merupakan pasangan asam konjugasinya.',
    distractorExplanations: {
      A: 'H₂SO₄ mendonorkan proton sehingga bertindak sebagai asam Brønsted–Lowry, dan HSO₄⁻ adalah basa konjugasinya (bukan pasangan basa-asam konjugasi yang ditanyakan).',
      C: 'HF dan HSO₄⁻ bukan pasangan konjugasi karena tersusun dari kerangka atom pusat yang sama sekali berbeda (fluorin vs sulfur).',
      D: 'H₂SO₄ dan H₂F⁺ bukan pasangan konjugasi karena berasal dari dua molekul reaktan yang berlainan.',
      E: 'Urutan terbalik; H₂F⁺ adalah asam konjugasi hasil reaksi, sedangkan HF adalah molekul basa awalnya.',
    },
    isVerified: true,
  },
  {
    id: 2,
    questionNumber: 2,
    topic: 'Reaksi Kimia Asam dengan Logam Aktif & Garam Karbonat',
    cognitiveLevel: 'C3',
    cognitiveLabel: 'C3 — Mengaplikasikan',
    indicator:
      'Mengaplikasikan sifat kimia larutan asam dalam memprediksi gas hasil reaksi penggantian tunggal dengan logam seng dan reaksi penetralan dengan garam kalsium karbonat.',
    stimulus:
      'Di laboratorium kimia, seorang siswa melakukan dua pengujian terpisah:\n• Tabung 1: Butiran logam seng (Zn) direaksikan dengan larutan asam klorida (HCl). Gas yang keluar ditampung dan didekatkan ke nyala api kecil, menimbulkan letupan ringan khas (pop sound).\n• Tabung 2: Serbuk batu pualam/kapur (CaCO₃) direaksikan dengan larutan asam cuka (CH₃COOH). Gas yang terbentuk dialirkan ke dalam air kapur jenuh (Ca(OH)₂), menyebabkan larutan menjadi keruh putih.',
    question:
      'Berdasarkan sifat kimia larutan asam tersebut, formula kimia gas yang dihasilkan pada Tabung 1 dan Tabung 2 secara berturut-turut beserta prinsip reaksinya adalah...',
    options: [
      {
        key: 'A',
        text: 'Gas Cl₂ dari oksidasi ion klorida dan gas CO dari peruraian garam kalsium.',
      },
      {
        key: 'B',
        text: 'Gas H₂ dari reduksi ion hidrogen dan gas CO₂ dari dekomposisi ion karbonat.',
      },
      {
        key: 'C',
        text: 'Gas O₂ dari pemecahan molekul air dan gas CH₄ dari peruraian asam asetat.',
      },
      {
        key: 'D',
        text: 'Gas Cl₂ dari reduksi asam mineral dan gas SO₂ dari penguraian ion klorida.',
      },
      {
        key: 'E',
        text: 'Gas CO₂ dari reduksi seng logam dan gas H₂ dari dekomposisi batu pualam.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Larutan asam memiliki dua sifat kimia khas: (1) Bereaksi dengan logam aktif (seperti Zn, Mg, Fe) melepaskan gas hidrogen (H₂): Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑ yang memicu letupan kecil saat disulut api; (2) Bereaksi dengan garam karbonat (CaCO₃) melepaskan gas karbon dioksida (CO₂): CaCO₃(s) + 2CH₃COOH(aq) → (CH₃COO)₂Ca(aq) + H₂O(l) + CO₂(g)↑ yang mengeruhkan air kapur akibat pembentukan kembali endapan CaCO₃.',
    correctReason:
      'Reaksi logam seng dengan asam menghasilkan gas hidrogen (H₂), dan reaksi garam karbonat dengan asam menghasilkan gas karbon dioksida (CO₂).',
    distractorExplanations: {
      A: 'Gas klorin (Cl₂) berbau menyengat dan berwarna kuning kehijauan, bukan gas yang meletup saat disulut; reaksi asam dengan karbonat menghasilkan CO₂, bukan gas monoksida CO.',
      C: 'Reaksi asam dengan logam dan karbonat bukan reaksi elektrolisis ataupun dekarboksilasi penghasil metana (CH₄).',
      D: 'Tidak ada unsur belerang (sulfur) dalam pereaksi untuk menghasilkan gas sulfur dioksida (SO₂).',
      E: 'Penetapan formula gas terbalik antara Tabung 1 (logam menghasilkan H₂) dan Tabung 2 (karbonat menghasilkan CO₂).',
    },
    isVerified: true,
  },
  {
    id: 3,
    questionNumber: 3,
    topic: 'Aplikasi Reaksi Netralisasi Medis (Antasida)',
    cognitiveLevel: 'C3',
    cognitiveLabel: 'C3 — Mengaplikasikan',
    indicator:
      'Mengaplikasikan konsep reaksi penetralan asam-basa untuk menentukan mekanisme kerja antasida berbahan aktif magnesium hidroksida dalam mengatasi hiperasiditas lambung.',
    stimulus:
      'Penderita penyakit maag mengalami peningkatan konsentrasi asam klorida (HCl) dalam getah lambung (pH 1.0–1.5) yang menyebabkan nyeri ulu hati. Dokter meresepkan suspensi obat maag berbahan aktif magnesium hidroksida (Mg(OH)₂).',
    question:
      'Persamaan reaksi netralisasi molekuler yang berlangsung di lambung pasien serta alasan ilmiah penggunaan Mg(OH)₂ dibandingkan basa kuat seperti NaOH adalah...',
    options: [
      {
        key: 'A',
        text: 'Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l), karena Mg(OH)₂ sukar larut sehingga bekerja aman tanpa efek kaustik merusak lambung.',
      },
      {
        key: 'B',
        text: 'Mg(OH)₂(s) + HCl(aq) → MgCl(aq) + H₂O(l), karena Mg(OH)₂ melepaskan gas klorin aktif yang mampu membasmi bakteri di lambung.',
      },
      {
        key: 'C',
        text: 'Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l), karena NaOH bereaksi terlalu lambat dalam menetralkan kelebihan asam klorida lambung.',
      },
      {
        key: 'D',
        text: 'Mg(OH)₂(s) + 2HCl(aq) → MgH₂(s) + Cl₂O(g), karena Mg(OH)₂ mengikat molekul air bebas untuk menurunkan volume cairan getah lambung.',
      },
      {
        key: 'E',
        text: '2Mg(OH)₂(s) + HCl(aq) → Mg₂Cl(aq) + 2H₂O₂(aq), karena NaOH tidak mampu mengikat ion hidrogen dari larutan asam klorida lambung.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'Antasida bekerja berdasarkan reaksi netralisasi: Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l). Basa kuat terlarut seperti NaOH dilarang keras dikonsumsi karena bersifat kaustik, melepaskan ion OH⁻ dalam jumlah masif secara instan, dan menyebabkan luka bakar kimiawi pada jaringan esofagus dan mukosa lambung. Mg(OH)₂ yang sukar larut hanya terdisosiasi melepaskan ion OH⁻ sebanding dengan keberadaan ion H⁺ asam berlebih, sehingga menaikkan pH lambung ke kisaran aman (pH 3–4) tanpa merusak lambung.',
    correctReason:
      'Persamaan reaksi setara adalah Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O, dan sifat kelarutannya yang rendah menjadikan Mg(OH)₂ aman sebagai antasida lambung tanpa efek kaustik.',
    distractorExplanations: {
      B: 'Rumus senyawa magnesium klorida adalah MgCl₂ (bukan MgCl), dan reaksi netralisasi sama sekali tidak menghasilkan gas klorin beracun.',
      C: 'Pernyataan tentang laju reaksi keliru; NaOH adalah basa kuat yang bereaksi instan namun bersifat kaustik ekstrem berbahaya bagi dinding lambung.',
      D: 'Reaksi netralisasi menghasilkan garam magnesium klorida dan air, bukan senyawa magnesium hidrida (MgH₂) atau gas diklorin monoksida (Cl₂O).',
      E: 'Reaksi netralisasi tidak menghasilkan senyawa peroksida (H₂O₂), dan NaOH pada kenyataannya bereaksi sangat cepat dengan asam lambung.',
    },
    isVerified: true,
  },
  {
    id: 4,
    questionNumber: 4,
    topic: 'Keterbatasan Teori Asam-Basa Arrhenius & Brønsted vs Teori Lewis',
    cognitiveLevel: 'C4',
    cognitiveLabel: 'C4 — Menganalisis',
    indicator:
      'Menganalisis alasan mengapa reaksi pembentukan ikatan kovalen koordinasi pada gas amonia dengan boron trifluorida tidak dapat dijelaskan oleh teori Arrhenius maupun Brønsted–Lowry, melainkan dijelaskan oleh teori Lewis.',
    stimulus:
      'Diberikan persamaan reaksi kimia yang berlangsung pada fasa gas tanpa pelarut air:\nNH₃(g) + BF₃(g) → H₃N:BF₃(s)\nBerdasarkan struktur Lewis: atom nitrogen pada NH₃ memiliki sepasang elektron bebas (PEB), sedangkan atom boron pada BF₃ hanya dikelilingi oleh 6 elektron valensi (memiliki orbital kosong dan belum memenuhi kaidah oktet).',
    question:
      'Analisis yang paling tepat mengenai peran kedua zat dan cakupan teori asam-basa pada reaksi tersebut adalah...',
    options: [
      {
        key: 'A',
        text: 'NH₃ bertindak sebagai asam Brønsted–Lowry karena memindahkan partikel proton ke orbital atom boron.',
      },
      {
        key: 'B',
        text: 'BF₃ bertindak sebagai basa Arrhenius karena melepaskan pasangan ion hidroksida ke fasa gas reaksi.',
      },
      {
        key: 'C',
        text: 'BF₃ bertindak sebagai asam Lewis karena menerima pasangan elektron bebas dari atom nitrogen NH₃.',
      },
      {
        key: 'D',
        text: 'BF₃ bertindak sebagai basa Lewis karena menyumbangkan pasangan elektron bebas milik atom fluorin.',
      },
      {
        key: 'E',
        text: 'NH₃ bertindak sebagai asam Lewis karena menerima limpahan elektron dari ikatan kovalen boron.',
      },
    ],
    correctAnswer: 'C',
    explanation:
      'Teori Arrhenius terbatas pada pelarut air dan pelepasan ion H⁺/OH⁻; teori Brønsted–Lowry mensyaratkan transfer proton H⁺. Reaksi NH₃(g) + BF₃(g) tidak melibatkan pelarut air maupun transfer proton H⁺, sehingga gagal dijelaskan oleh kedua teori tersebut. Gilbert N. Lewis (1923) memperluas definisi: basa Lewis adalah donor pasangan elektron bebas (PEB), yaitu NH₃; sedangkan asam Lewis adalah akseptor pasangan elektron bebas pada orbital kosongnya, yaitu BF₃. Keduanya membentuk ikatan kovalen koordinasi H₃N:BF₃.',
    correctReason:
      'BF₃ kekurangan pasangan elektron valensi (oktet tak lengkap) sehingga bertindak sebagai akseptor PEB (asam Lewis) saat bereaksi dengan NH₃ (basa Lewis).',
    distractorExplanations: {
      A: 'Tidak ada partikel proton H⁺ yang dipindahkan dari NH₃ ke atom boron, sehingga teori Brønsted–Lowry tidak berlaku.',
      B: 'Reaksi berlangsung dalam wujud gas tanpa pelarut air dan BF₃ sama sekali tidak memiliki gugus ion hidroksida (OH⁻).',
      D: 'BF₃ bertindak sebagai akseptor pasangan elektron (asam Lewis), bukan donor pasangan elektron (basa Lewis).',
      E: 'Atom nitrogen pada NH₃ menyumbangkan PEB (donor/basa Lewis), bukan bertindak sebagai asam Lewis.',
    },
    isVerified: true,
  },
  {
    id: 5,
    questionNumber: 5,
    topic: 'Analisis Data Uji Kertas Lakmus & Daya Hantar Elektrolit',
    cognitiveLevel: 'C4',
    cognitiveLabel: 'C4 — Menganalisis',
    indicator:
      'Menganalisis tabel data hasil pengujian kertas lakmus merah dan biru serta daya hantar listrik pada beberapa sampel larutan tak berlabel untuk menentukan klasifikasi sifat larutan secara akurat.',
    stimulus:
      'Tabel data pengamatan uji sifat larutan pada empat sampel cairan tak berlabel di laboratorium:\n' +
      '• Sampel W: Lakmus Merah → Tetap Merah | Lakmus Biru → Berubah Merah | Nyala Lampu: Terang, banyak gelembung gas\n' +
      '• Sampel X: Lakmus Merah → Berubah Biru | Lakmus Biru → Tetap Biru | Nyala Lampu: Terang, banyak gelembung gas\n' +
      '• Sampel Y: Lakmus Merah → Tetap Merah | Lakmus Biru → Tetap Biru | Nyala Lampu: Tidak menyala, tanpa gelembung\n' +
      '• Sampel Z: Lakmus Merah → Tetap Merah | Lakmus Biru → Berubah Merah | Nyala Lampu: Redup, sedikit gelembung gas',
    question:
      'Berdasarkan data eksperimen tersebut, analisis yang paling tepat mengenai klasifikasi larutan W, X, Y, dan Z adalah...',
    options: [
      {
        key: 'A',
        text: 'Larutan W adalah basa kuat, X adalah asam kuat, Y adalah larutan asam lemah, dan Z adalah garam netral.',
      },
      {
        key: 'B',
        text: 'Larutan W adalah asam kuat, X adalah basa kuat, Y adalah netral non-elektrolit, dan Z adalah asam lemah.',
      },
      {
        key: 'C',
        text: 'Larutan W adalah asam lemah, X adalah basa lemah, Y adalah asam non-elektrolit, dan Z adalah asam kuat.',
      },
      {
        key: 'D',
        text: 'Larutan W adalah asam kuat, X adalah basa lemah, Y adalah basa non-elektrolit, dan Z adalah basa kuat.',
      },
      {
        key: 'E',
        text: 'Larutan W adalah basa lemah, X adalah asam lemah, Y adalah netral non-elektrolit, dan Z adalah basa kuat.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Indikator kertas lakmus: Asam memerahkan lakmus biru dan mempertahankan lakmus merah; Basa membirukan lakmus merah dan mempertahankan lakmus biru; Netral mempertahankan warna awal kedua lakmus. Uji elektrolit: Nyala terang menandakan ionisasi 100% (elektrolit kuat), nyala redup/gelembung sedikit menandakan ionisasi sebagian (elektrolit lemah), dan mati tanpa gelembung menandakan zat molekuler non-elektrolit. Maka:\n• W: Asam + Elektrolit Kuat = Asam Kuat (misal HCl 0.1 M)\n• X: Basa + Elektrolit Kuat = Basa Kuat (misal NaOH 0.1 M)\n• Y: Netral + Non-elektrolit = Netral Non-elektrolit (misal Akuades/Sukrosa)\n• Z: Asam + Elektrolit Lemah = Asam Lemah (misal CH₃COOH 0.1 M)',
    correctReason:
      'Klasifikasi W (asam kuat), X (basa kuat), Y (netral non-elektrolit), dan Z (asam lemah) sepenuhnya konsisten dengan data perubahan warna indikator dan gejala daya hantar listrik.',
    distractorExplanations: {
      A: 'Larutan W memerahkan lakmus biru yang merupakan ciri khas larutan asam, bukan basa.',
      C: 'Larutan W menyalakan lampu dengan terang (elektrolit kuat), sedangkan Z hanya redup (elektrolit lemah); klasifikasi keduanya terbalik.',
      D: 'Larutan Z memerahkan lakmus biru sehingga bersifat asam lemah, bukan basa.',
      E: 'Zat yang memerahkan kertas lakmus biru adalah larutan asam, bukan larutan basa.',
    },
    isVerified: true,
  },
  {
    id: 6,
    questionNumber: 6,
    topic: 'Analisis Zat Amfiprotik pada Ionisasi Asam Poliprotik',
    cognitiveLevel: 'C4',
    cognitiveLabel: 'C4 — Menganalisis',
    indicator:
      'Menganalisis spesi kimia yang berperan sebagai zat amfiprotik (amfoter) pada reaksi kesetimbangan ionisasi bertahap asam fosfat (H₃PO₄).',
    stimulus:
      'Asam fosfat (H₃PO₄) adalah asam poliprotik yang mengalami tiga tahap reaksi ionisasi bertingkat dalam air:\n' +
      '(1) H₃PO₄(aq) + H₂O(l) ⇌ H₂PO₄⁻(aq) + H₃O⁺(aq)\n' +
      '(2) H₂PO₄⁻(aq) + H₂O(l) ⇌ HPO₄²⁻(aq) + H₃O⁺(aq)\n' +
      '(3) HPO₄²⁻(aq) + H₂O(l) ⇌ PO₄³⁻(aq) + H₃O⁺(aq)',
    question:
      'Berdasarkan ketiga persamaan reaksi kesetimbangan tersebut, pasangan spesi turunan fosfat yang bersifat amfiprotik (dapat bertindak sebagai asam Brønsted–Lowry sekaligus basa Brønsted–Lowry) adalah...',
    options: [
      {
        key: 'A',
        text: 'Spesi H₃PO₄ dan PO₄³⁻ bertindak sebagai pasangan amfiprotik.',
      },
      {
        key: 'B',
        text: 'Spesi H₃PO₄ dan H₂PO₄⁻ bertindak sebagai pasangan amfiprotik.',
      },
      {
        key: 'C',
        text: 'Spesi H₂PO₄⁻ dan HPO₄²⁻ bertindak sebagai pasangan amfiprotik.',
      },
      {
        key: 'D',
        text: 'Spesi PO₄³⁻ dan H₃O⁺ bertindak sebagai pasangan amfiprotik.',
      },
      {
        key: 'E',
        text: 'Spesi HPO₄²⁻ dan PO₄³⁻ bertindak sebagai pasangan amfiprotik.',
      },
    ],
    correctAnswer: 'C',
    explanation:
      'Spesi amfiprotik adalah spesi yang dapat mendonorkan proton (asam) atau menerima proton (basa). Pada tahapan reaksi di atas:\n• H₂PO₄⁻: Pada reaksi (1) bertindak sebagai basa konjugasi dari H₃PO₄ (akseptor proton ke arah kiri), namun pada reaksi (2) bertindak sebagai asam pendonor proton ke H₂O.\n• HPO₄²⁻: Pada reaksi (2) bertindak sebagai basa konjugasi dari H₂PO₄⁻, namun pada reaksi (3) bertindak sebagai asam pendonor proton ke H₂O.\nOleh karena itu, kedua anion H₂PO₄⁻ dan HPO₄²⁻ memiliki sifat amfiprotik ganda.',
    correctReason:
      'H₂PO₄⁻ dan HPO₄²⁻ keduanya memiliki proton yang dapat dilepaskan sekaligus muatan negatif yang dapat menerima proton pada tahapan reaksi kesetimbangan bertingkat.',
    distractorExplanations: {
      A: 'H₃PO₄ hanya dapat mendonorkan proton (asam), sedangkan PO₄³⁻ tidak memiliki proton lagi sehingga hanya bisa menerima proton (basa murni).',
      B: 'H₃PO₄ tidak dapat bertindak sebagai basa dalam larutan air encer (tidak membentuk H₄PO₄⁺).',
      D: 'PO₄³⁻ tidak memiliki proton untuk didonorkan, dan H₃O⁺ adalah asam kuat terhidrasi yang tidak menerima proton lagi di larutan encer.',
      E: 'PO₄³⁻ bukan zat amfiprotik karena tidak memiliki atom hidrogen asam yang dapat dilepas.',
    },
    isVerified: true,
  },
  {
    id: 7,
    questionNumber: 7,
    topic: 'Analisis Persamaan Ion Lengkap, Ion Bersih, & Ion Penonton',
    cognitiveLevel: 'C4',
    cognitiveLabel: 'C4 — Menganalisis',
    indicator:
      'Menganalisis perbedaan persamaan molekuler, ion lengkap, dan ion bersih pada reaksi penetralan asam sulfat encer dengan kalium hidroksida untuk mengidentifikasi ion penonton.',
    stimulus:
      'Diberikan persamaan reaksi molekuler antara larutan asam sulfat encer dengan larutan kalium hidroksida:\nH₂SO₄(aq) + 2KOH(aq) → K₂SO₄(aq) + 2H₂O(l)',
    question:
      'Pasangan ion manakah yang bertindak sebagai ion penonton (spectator ions), dan bagaimanakah persamaan reaksi ion bersih (net ionic equation) yang sesungguhnya menggambarkan proses netralisasi tersebut?',
    options: [
      {
        key: 'A',
        text: 'Ion penonton adalah H⁺ dan OH⁻, dengan reaksi ion bersih 2K⁺(aq) + SO₄²⁻(aq) → K₂SO₄(s).',
      },
      {
        key: 'B',
        text: 'Ion penonton adalah K⁺ dan SO₄²⁻, dengan reaksi ion bersih H⁺(aq) + OH⁻(aq) → H₂O(l).',
      },
      {
        key: 'C',
        text: 'Ion penonton adalah K⁺ dan H₂O, dengan reaksi ion bersih H₂SO₄(aq) + 2OH⁻(aq) → 2H₂O(l).',
      },
      {
        key: 'D',
        text: 'Ion penonton adalah SO₄²⁻ dan H⁺, dengan reaksi ion bersih 2K⁺(aq) + 2OH⁻(aq) → 2KOH(aq).',
      },
      {
        key: 'E',
        text: 'Ion penonton adalah K⁺ dan H⁺, dengan reaksi ion bersih SO₄²⁻(aq) + 2OH⁻(aq) → K₂SO₄(aq).',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Dalam larutan berair, senyawa asam kuat dan basa kuat terurai menjadi ion-ionnya:\nPersamaan Ion Lengkap: 2H⁺(aq) + SO₄²⁻(aq) + 2K⁺(aq) + 2OH⁻(aq) → 2K⁺(aq) + SO₄²⁻(aq) + 2H₂O(l)\nIon K⁺ dan SO₄²⁻ hadir di sisi reaktan maupun produk dalam keadaan terhidrasi bebas tanpa mengalami perubahan ikatan atau wujud (ion penonton / spectator ions). Mengeliminasi ion penonton menghasilkan Persamaan Ion Bersih: 2H⁺(aq) + 2OH⁻(aq) → 2H₂O(l) atau disederhanakan menjadi H⁺(aq) + OH⁻(aq) → H₂O(l).',
    correctReason:
      'Ion K⁺ dan SO₄²⁻ tidak berpartisipasi dalam pembentukan molekul baru (ion penonton), sehingga reaksi penetralan sejati adalah penggabungan ion hidrogen dan hidroksida membentuk air netral.',
    distractorExplanations: {
      A: 'H⁺ dan OH⁻ adalah spesi aktif pereaksi utama, bukan ion penonton; K₂SO₄ larut sempurna dalam air (aq) dan tidak mengendap sebagai padatan (s).',
      C: 'Molekul air (H₂O) adalah produk reaksi berwujud cairan murni, bukan ion penonton.',
      D: 'Ion H⁺ berpartisipasi aktif dalam pembentukan air sehingga bukan ion penonton, dan ion K⁺ serta OH⁻ tidak bereaksi membentuk senyawa tak terionisasi.',
      E: 'Ion H⁺ adalah pereaksi utama bukan ion penonton, dan reaksi ion bersih tidak melibatkan pembentukan kembali ion sulfat dan hidroksida.',
    },
    isVerified: true,
  },
  {
    id: 8,
    questionNumber: 8,
    topic: 'Evaluasi Pengaruh Kepolaran Pelarut terhadap Ionisasi Asam',
    cognitiveLevel: 'C5',
    cognitiveLabel: 'C5 — Mengevaluasi',
    indicator:
      'Mengevaluasi klaim ilmiah mengenai perilaku keasaman dan daya hantar listrik gas hidrogen klorida (HCl) saat dilarutkan ke dalam pelarut non-polar (benzena) dibandingkan pelarut polar (air).',
    stimulus:
      'Seorang siswa membuat pernyataan tertulis:\n"Karena gas HCl merupakan asam kuat yang terionisasi sempurna, maka jika gas HCl dilarutkan ke dalam pelarut benzena murni (C₆H₆), larutan tersebut akan tetap memerahkan kertas lakmus biru kering dan menyalakan lampu alat uji elektrolit sama terangnya dengan larutan HCl dalam air."\nNamun saat dilakukan pengujian riil di laboratorium, ternyata larutan HCl dalam benzena tidak mengubah warna lakmus biru kering sama sekali dan lampu alat uji elektrolit tidak menyala.',
    question:
      'Evaluasi kritis yang paling tepat untuk mengoreksi kekeliruan pemikiran siswa tersebut berdasarkan teori asam-basa modern adalah...',
    options: [
      {
        key: 'A',
        text: 'Pendapat siswa keliru karena benzena adalah pelarut basa kuat yang mengikat seluruh ion klorida sehingga larutan kehilangan sifat asam.',
      },
      {
        key: 'B',
        text: 'Pendapat siswa keliru karena transfer proton asam membutuhkan pelarut polar sebagai akseptor, sedangkan dalam benzena HCl tidak terionisasi.',
      },
      {
        key: 'C',
        text: 'Pendapat siswa keliru karena gas HCl hanya dapat terionisasi menjadi pembawa muatan listrik jika dipanaskan melampaui titik didih benzena.',
      },
      {
        key: 'D',
        text: 'Pendapat siswa keliru karena molekul benzena mengoksidasi ikatan kovalen gas HCl menjadi gas klorin netral yang tidak reaktif terhadap lakmus.',
      },
      {
        key: 'E',
        text: 'Pendapat siswa keliru karena sifat elektrolit asam kuat hanya dapat muncul apabila ke dalam larutan ditambahkan katalisator logam aktif.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Menurut konsep Brønsted–Lowry, asam hanya dapat mendonorkan proton (H⁺) apabila terdapat zat lain yang bertindak sebagai akseptor proton (basa). Molekul air (H₂O) bersifat polar dan memiliki pasangan elektron bebas yang mampu menarik proton membentuk ion hidronium (H₃O⁺) dan Cl⁻ (terjadi ionisasi dan menghantarkan arus listrik). Sebaliknya, benzena (C₆H₆) adalah senyawa hidrokarbon non-polar tanpa kemampuan menarik proton. Oleh karena itu, gas HCl dalam benzena tetap terlarut sebagai molekul kovalen diatomik netral HCl tanpa terionisasi, sehingga tidak menghasilkan ion bebas pembawa muatan listrik dan tidak dapat memerahkan lakmus kering.',
    correctReason:
      'Ionisasi asam membutuhkan pelarut polar amfiprotik yang bertindak sebagai akseptor proton; dalam pelarut non-polar seperti benzena, transfer proton tidak dapat berlangsung.',
    distractorExplanations: {
      A: 'Benzena adalah hidrokarbon aromatik netral non-polar, bukan zat basa kuat.',
      C: 'Sifat keasaman larutan tidak bergantung pada pemanasan melampaui titik didih benzena melainkan memerlukan interaksi polar pelarut.',
      D: 'Benzena tidak mengoksidasi gas HCl menjadi gas klorin; ketiadaan perubahan lakmus murni diakibatkan ketiadaan ion H⁺ bebas.',
      E: 'Daya hantar listrik larutan asam kuat muncul spontan dari ionisasinya dalam air, bukan karena penambahan logam.',
    },
    isVerified: true,
  },
  {
    id: 9,
    questionNumber: 9,
    topic: 'Evaluasi Netralisasi Medis Asam Lambung dengan Antasida',
    cognitiveLevel: 'C5',
    cognitiveLabel: 'C5 — Mengevaluasi',
    indicator:
      'Mengevaluasi ketepatan dan profil keamanan zat penetral medis pada kelebihan asam lambung berdasarkan sifat kimia asam-basa dan keselamatan jaringan biologis.',
    stimulus:
      'Seseorang mengalami hiperasiditas lambung akibat sekresi berlebih asam klorida (HCl 0.1 M, pH ≈ 1.5). Di laboratorium farmasi tersedia beberapa zat kimia penetral:\n(1) Larutan soda api (NaOH 1 M)\n(2) Suspensi magnesium hidroksida (Mg(OH)₂)\n(3) Kalsium karbonat (CaCO₃)\n(4) Asam cuka makan pekat (CH₃COOH 25%)',
    question:
      'Berdasarkan prinsip reaksi netralisasi dan keselamatan medis organ pencernaan, evaluasilah zat penetral yang paling tepat, aman, dan rasional digunakan sebagai bahan aktif antasida...',
    options: [
      {
        key: 'A',
        text: 'Larutan NaOH dipilih karena merupakan basa kuat terlarut yang bereaksi paling cepat menetralkan seluruh asam lambung secara seketika.',
      },
      {
        key: 'B',
        text: 'Suspensi Mg(OH)₂ atau CaCO₃ dipilih karena sukar larut sehingga menetralkan kelebihan asam secara bertahap tanpa merusak mukosa lambung.',
      },
      {
        key: 'C',
        text: 'Larutan asam cuka pekat dipilih karena asam asetat mampu menekan sekresi asam klorida lambung melalui mekanisme inhibisi kompetitif.',
      },
      {
        key: 'D',
        text: 'Campuran NaOH dan asam cuka dipilih karena garam natrium asetat yang terbentuk dapat menurunkan volume cairan lambung secara efektif.',
      },
      {
        key: 'E',
        text: 'Air murni tanpa zat aditif dipilih karena kelebihan asam klorida lambung akan terurai secara spontan menjadi gas yang tidak berbahaya.',
      },
    ],
    correctAnswer: 'B',
    explanation:
      'Prinsip penetralan asam lambung secara medis:\n• Kelebihan asam lambung (HCl) dinetralkan secara aman oleh basa bervalensi dua yang sukar larut, seperti magnesium hidroksida: Mg(OH)₂(s) + 2HCl(aq) → MgCl₂(aq) + 2H₂O(l) atau kalsium karbonat: CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + H₂O(l) + CO₂(g).\n• Basa dengan kelarutan rendah (suspensi) melepaskan ion OH⁻ atau CO₃²⁻ secara bertahap hanya saat bereaksi dengan kelebihan asam, menjaga pH lambung tetap berada pada rentang fisiologis aman (pH 3–5).\n• Penggunaan basa kuat larut seperti soda api (NaOH) sangat dilarang keras karena bersifat kaustik ekstrem dan dapat menyebabkan perforasi (kebocoran) dinding mukosa lambung serta luka bakar kimiawi organ internal.',
    correctReason:
      'Mg(OH)₂ dan CaCO₃ menetralkan kelebihan asam lambung secara bertahap dan terkontrol tanpa merusak jaringan mukosa lambung.',
    distractorExplanations: {
      A: 'Soda api (NaOH) adalah basa kuat kaustik yang sangat berbahaya bagi organ dalam manusia karena dapat membakar mukosa lambung secara permanen.',
      C: 'Menambahkan asam cuka pekat justru akan menambah populasi ion H⁺ bebas dan memperparah inflamasi atau tukak pada dinding lambung.',
      D: 'Memasukkan reaktan basa kuat dan asam pekat ke organ internal membahayakan keselamatan pasien akibat panas eksoterm dan sifat korosif.',
      E: 'Asam klorida encer dalam lambung tidak terurai menjadi gas klorin melainkan memerlukan reaksi netralisasi garam dan air.',
    },
    isVerified: true,
  },
  {
    id: 10,
    questionNumber: 10,
    topic: 'Evaluasi Remediasi Ekologis Tanah Gambut Masam',
    cognitiveLevel: 'C5',
    cognitiveLabel: 'C5 — Mengevaluasi',
    indicator:
      'Mengevaluasi efektivitas, kelayakan ekologis, dan profil keamanan zat penetral tanah masam dalam pertanian lahan gambut.',
    stimulus:
      'Kelompok tani menghadapi masalah lahan gambut yang sangat masam (pH ≈ 3.2) akibat tingginya konsentrasi asam humat dan fulvat alami serta oksidasi mineral pirit. Keasaman ekstrem ini mengikat unsur hara fosfor dan meracuni perakaran tanaman jagung. Pengurus kelompok tani mempertimbangkan tiga alternatif zat untuk menaikkan pH tanah ke rentang netral-ideal (pH 6.0–6.8):\n• Opsi I: Kalsium karbonat (CaCO₃ / dolomit / kapur pertanian)\n• Opsi II: Soda api padat (NaOH / natrium hidroksida)\n• Opsi III: Pupuk amonium sulfat ((NH₄)₂SO₄)',
    question:
      'Berdasarkan pertimbangan kapasitas netralisasi, dampak keberlanjutan ekosistem mikroba tanah, dan suplai hara esensial, evaluasi ilmiah yang paling tepat adalah...',
    options: [
      {
        key: 'A',
        text: 'Opsi II (NaOH) paling tepat karena menaikkan pH secara instan dan melarutkan seluruh mineral beracun tanpa meninggalkan endapan garam.',
      },
      {
        key: 'B',
        text: 'Opsi III ((NH₄)₂SO₄) paling tepat karena ion amonium berperan sebagai basa konjugasi yang langsung menyuplai hara nitrogen pada tanah.',
      },
      {
        key: 'C',
        text: 'Opsi I (CaCO₃) paling tepat karena menetralkan asam secara bertahap, menyediakan hara kalsium, dan menjaga stabilitas ekosistem tanah.',
      },
      {
        key: 'D',
        text: 'Opsi I dan II sama-sama tepat karena senyawa basa logam tersebut memiliki daya netralisasi yang setara terhadap keasaman tanah gambut.',
      },
      {
        key: 'E',
        text: 'Opsi II dan III paling tepat karena kombinasi basa kuat dan garam amonium mampu membentuk sistem penyangga pH alami di lahan gambut.',
      },
    ],
    correctAnswer: 'C',
    explanation:
      'Evaluasi ilmiah remediasi tanah gambut masam:\n• CaCO₃ (dolomit/kapur pertanian) adalah zat penetral ideal karena memiliki kelarutan moderat dan daya sangga alami (buffering). Reaksi: CaCO₃(s) + 2H⁺(aq) → Ca²⁺(aq) + H₂O(l) + CO₂(g)↑ berlangsung terkendali hingga pH tanah mencapai titik netral tanpa risiko kenaikan pH berlebih (over-liming). Selain itu, CaCO₃ menyuplai kation kalsium (Ca²⁺) yang memperbaiki agregat tanah serta melepaskan gas CO₂ yang meningkatkan aerasi tanah.\n• NaOH (Opsi II) dilarang karena merupakan basa kuat kaustik yang menaikkan pH secara liar (pH > 12), merusak materi organik, mematikan mikroba penyubur tanah, dan menyebabkan toksisitas ion natrium (salinisasi).\n• Amonium sulfat (Opsi III) adalah pupuk fisiologis masam; proses nitrifikasi NH₄⁺ menjadi NO₃⁻ justru memproduksi ion H⁺ tambahan yang kian memperparah keasaman tanah.',
    correctReason:
      'CaCO₃ bekerja dengan kapasitas sangga alami yang lembut, menaikkan pH ke rentang optimal secara stabil, serta menyumbang hara kalsium tanpa merusak ekosistem mikroba tanah.',
    distractorExplanations: {
      A: 'NaOH sangat kaustik, membunuh bakteri menguntungkan, merusak struktur fisik tanah gambut, dan menimbulkan keracunan ion Na⁺ bagi tanaman.',
      B: 'Amonium sulfat adalah zat pembentuk asam (fisiologis masam) yang justru menurunkan pH tanah saat ion amonium dioksidasi oleh mikroba tanah.',
      D: 'CaCO₃ adalah garam basa berdisolusi terkendali, sedangkan NaOH adalah basa kuat kaustik agresif; dampak biologis keduanya bertolak belakang.',
      E: 'Kombinasi NaOH dan amonium sulfat justru melepaskan gas amonia beracun serta gagal menghasilkan daya sangga yang aman bagi tanah gambut.',
    },
    isVerified: true,
  },
]

