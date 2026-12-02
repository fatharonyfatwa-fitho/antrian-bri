// ============================================================
// Isi slide informasi di layar TV. Edit file ini lalu simpan,
// TV akan memuat ulang otomatis (saat development).
// ============================================================

/** Nama ikon yang tersedia (lihat komponen Icon di InfoSlides.tsx) */
export type IconName =
  | 'phone' | 'store' | 'briefcase' | 'card' | 'calendar' | 'qr' | 'shield' | 'clock'
  | 'megaphone' | 'trending' | 'percent' | 'users' | 'call' | 'check' | 'idcard'
  | 'file' | 'banknote' | 'transfer';

/** Lama tiap slide tampil (detik) */
export const SLIDE_SECONDS = 12;

/** Slide mana saja yang ditampilkan dan urutannya.
 *  Pilihan: 'bunga' | 'saham' | 'produk' | 'layanan' | 'waspada' | 'unit'  */
export const SLIDE_ORDER = ['bunga', 'saham', 'produk', 'layanan', 'waspada', 'unit'] as const;

// ---------- SAHAM BBRI ----------
// Data saham normalnya diambil OTOMATIS dari server (lihat server/src/market.ts).
// Angka di bawah ini hanya CADANGAN yang tampil jika server belum/tidak bisa mengambil data.
// Terakhir diperbarui manual: penutupan Senin, 30 November 2026.
export const STOCK = {
  symbol: 'BBRI',
  name: 'PT Bank Rakyat Indonesia (Persero) Tbk',
  exchange: 'Bursa Efek Indonesia',
  price: 3070, // harga penutupan
  prevClose: 3100,
  open: 3110,
  high: 3130,
  low: 3070,
  volume: '355,5 juta lembar',
  asOf: 'Penutupan Senin, 30 November 2026',
  source: 'Bursa Efek Indonesia',
  // harga penutupan harian (lama -> baru): 20, 23, 24, 25, 26, 27, 30 Nov 2026
  history: [3080, 3070, 3100, 3070, 3080, 3100, 3070],
  historyLabel: 'Harga penutupan 7 hari bursa terakhir (20–30 Nov 2026)',
  disclaimer:
    'Informasi ini disajikan untuk tujuan informasi umum dan bukan merupakan ajakan, penawaran, atau saran untuk membeli, menjual, atau menahan saham. Kinerja masa lalu tidak menjamin kinerja di masa depan. Keputusan investasi sepenuhnya menjadi tanggung jawab masing-masing investor.',
};

// ---------- SUKU BUNGA (tabelnya ada di rates.ts) ----------
export const RATES_NOTE =
  'Suku bunga dapat berubah sewaktu-waktu. Untuk informasi lengkap, silakan tanyakan kepada petugas kami.';

// ---------- PRODUK & LAYANAN ----------
export const PRODUCTS: { icon: IconName; name: string; tag: string; desc: string }[] = [
  { icon: 'phone', name: 'BRImo', tag: 'Mobile banking', desc: 'Transfer, bayar tagihan, dan cek saldo kapan saja dari ponsel Anda.' },
  { icon: 'store', name: 'BRILink', tag: 'Agen BRI', desc: 'Setor, tarik, dan transfer melalui agen BRILink terdekat dari rumah.' },
  { icon: 'briefcase', name: 'KUR BRI', tag: 'Pembiayaan usaha', desc: 'Tambah modal untuk mengembangkan usaha mikro, kecil, dan menengah.' },
  { icon: 'card', name: 'Britama', tag: 'Tabungan', desc: 'Tabungan harian yang praktis untuk transaksi dan kebutuhan Anda.' },
  { icon: 'calendar', name: 'Deposito', tag: 'Simpanan berjangka', desc: 'Pilihan tenor 1 hingga 24 bulan sesuai rencana keuangan Anda.' },
  { icon: 'qr', name: 'QRIS', tag: 'Pembayaran', desc: 'Bayar ke berbagai merchant cukup dengan memindai satu kode QR.' },
];

// ---------- LAYANAN DI LOKET ----------
// Sesuaikan dengan layanan yang benar-benar tersedia di unit ini.
export const LAYANAN: { code: string; icon: IconName; title: string; items: string[] }[] = [
  {
    code: 'A', icon: 'users', title: 'Customer Service',
    items: [
      'Pembukaan rekening baru',
      'Penggantian kartu ATM / debit',
      'Perubahan data nasabah',
      'Bantuan aktivasi BRImo',
      'Informasi produk & pengaduan',
    ],
  },
  {
    code: 'B', icon: 'banknote', title: 'Teller',
    items: [
      'Setor dan tarik tunai',
      'Transfer dan pemindahbukuan',
      'Pembayaran tagihan & angsuran',
      'Transaksi menggunakan buku tabungan',
    ],
  },
];
export const DOCS_TITLE = 'Siapkan dokumen berikut agar layanan lebih cepat';
export const DOCS: { icon: IconName; text: string }[] = [
  { icon: 'idcard', text: 'KTP asli' },
  { icon: 'card', text: 'Buku tabungan / kartu ATM' },
  { icon: 'phone', text: 'Ponsel untuk verifikasi' },
];

// ---------- WASPADA PENIPUAN ----------
export const SECURITY = {
  neverShareLabel: 'Jangan pernah bagikan:',
  neverShare: ['PIN', 'OTP', 'Password', 'CVV kartu'],
  tips: [
    { title: 'Waspada penelepon palsu', text: 'Petugas BRI tidak pernah meminta PIN, OTP, atau password Anda.' },
    { title: 'Unduh aplikasi resmi', text: 'Pasang BRImo hanya dari Google Play Store atau Apple App Store.' },
    { title: 'Abaikan tautan mencurigakan', text: 'Jangan buka link, file APK, atau pesan hadiah dari pengirim tak dikenal.' },
    { title: 'Tidak ada transfer "verifikasi"', text: 'BRI tidak pernah meminta Anda mentransfer uang untuk pengamanan rekening.' },
  ],
  contactLabel: 'Ragu atau menjadi korban? Hubungi',
  contact: 'Contact BRI 14017 / 1500017',
};

// ---------- INFO UNIT ----------
// days: 0 = Minggu ... 6 = Sabtu. open/close = null jika tutup.
export interface ScheduleRule { label: string; days: number[]; open: string | null; close: string | null }
export const UNIT_INFO: {
  schedule: ScheduleRule[];
  hoursNote: string;
  notices: { icon: IconName; text: string }[];
} = {
  schedule: [
    { label: 'Senin – Jumat', days: [1, 2, 3, 4, 5], open: '08:00', close: '15:00' },
    { label: 'Sabtu, Minggu & hari libur', days: [0, 6], open: null, close: null },
  ],
  hoursNote: 'Jadwal dapat berbeda pada hari libur nasional.',
  notices: [
    { icon: 'check', text: 'Terima kasih telah mengantre dengan tertib.' },
    { icon: 'idcard', text: 'Siapkan KTP dan buku tabungan / kartu ATM sebelum nomor Anda dipanggil.' },
    { icon: 'phone', text: 'Mohon ponsel dalam mode senyap di area layanan.' },
  ],
};
