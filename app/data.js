// DompetKita — seed data for the Santoso household, November 2026.
// All figures are realistic Indonesian household figures in rupiah (IDR).
// This file is the site's only data source; the app renders from it and
// keeps edits in memory (and localStorage on the visitor's own browser).

const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  monthLabel: 'November 2026',
  monthKey: '2026-11',
  members: 4,
  currency: 'IDR',
};

const INCOME_SOURCES = [
  { id: 'gaji', label: 'Gaji Bulanan', amount: 12500000 },
  { id: 'freelance', label: 'Freelance Desain', amount: 1200000 },
];

const CATEGORIES = [
  { id: 'belanja', label: 'Belanja Harian', color: '#2e7d6b', limit: 3000000 },
  { id: 'makanan', label: 'Makanan & Minuman', color: '#d97706', limit: 2000000 },
  { id: 'transport', label: 'Transportasi', color: '#2563eb', limit: 1200000 },
  { id: 'tagihan', label: 'Tagihan & Utilitas', color: '#7c3aed', limit: 1800000 },
  { id: 'pendidikan', label: 'Pendidikan', color: '#0891b2', limit: 1500000 },
  { id: 'kesehatan', label: 'Kesehatan', color: '#dc2626', limit: 800000 },
  { id: 'hiburan', label: 'Hiburan', color: '#db2777', limit: 600000 },
  { id: 'lainnya', label: 'Lainnya', color: '#64748b', limit: 400000 },
];

// Savings target: Rp 2.000.000 a month, tracked as a goal below.
const SAVINGS_TARGET = 2000000;

const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', note: '6x pengeluaran bulanan', target: 15000000, saved: 9250000, color: '#2e7d6b' },
  { id: 'liburan', name: 'Liburan Keluarga ke Yogyakarta', note: 'Berangkat Juni 2027', target: 8000000, saved: 3400000, color: '#d97706' },
  { id: 'laptop', name: 'Laptop untuk Anak', note: 'Untuk belajar dan tugas sekolah', target: 6500000, saved: 2100000, color: '#2563eb' },
  { id: 'dapur', name: 'Renovasi Dapur', note: 'Ganti kompor dan kabinet', target: 12000000, saved: 4800000, color: '#7c3aed' },
];

// Transactions for 1–26 November 2026. Type is 'out' (spending) or 'in' (income).
const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', desc: 'Gaji bulanan — PT Maju Bersama', category: 'income', type: 'in', amount: 12500000 },
  { id: 2, date: '2026-11-01', desc: 'Belanja mingguan — Pasar Tradisional', category: 'belanja', type: 'out', amount: 486000 },
  { id: 3, date: '2026-11-02', desc: 'Listrik PLN (token)', category: 'tagihan', type: 'out', amount: 312000 },
  { id: 4, date: '2026-11-02', desc: 'Bensin motor — Pertamina', category: 'transport', type: 'out', amount: 120000 },
  { id: 5, date: '2026-11-03', desc: 'Makan siang keluarga — Warteg Bahari', category: 'makanan', type: 'out', amount: 87500 },
  { id: 6, date: '2026-11-03', desc: 'SPP sekolah anak (November)', category: 'pendidikan', type: 'out', amount: 850000 },
  { id: 7, date: '2026-11-04', desc: 'Belanja bulanan — Supermarket', category: 'belanja', type: 'out', amount: 742000 },
  { id: 8, date: '2026-11-05', desc: 'Internet rumah (Indihome)', category: 'tagihan', type: 'out', amount: 350000 },
  { id: 9, date: '2026-11-06', desc: 'Ojek online ke kantor (5x)', category: 'transport', type: 'out', amount: 145000 },
  { id: 10, date: '2026-11-07', desc: 'Nonton bioskop keluarga', category: 'hiburan', type: 'out', amount: 210000 },
  { id: 11, date: '2026-11-08', desc: 'Sayur & buah — Tukang sayur keliling', category: 'belanja', type: 'out', amount: 164000 },
  { id: 12, date: '2026-11-09', desc: 'Freelance desain logo — Klien Bandung', category: 'income', type: 'in', amount: 1200000 },
  { id: 13, date: '2026-11-09', desc: 'Air PDAM', category: 'tagihan', type: 'out', amount: 186000 },
  { id: 14, date: '2026-11-10', desc: 'Kopi & sarapan — Kopi Kenangan', category: 'makanan', type: 'out', amount: 96000 },
  { id: 15, date: '2026-11-11', desc: 'Buku pelajaran & alat tulis', category: 'pendidikan', type: 'out', amount: 234000 },
  { id: 16, date: '2026-11-12', desc: 'Belanja mingguan — Pasar Tradisional', category: 'belanja', type: 'out', amount: 512000 },
  { id: 17, date: '2026-11-13', desc: 'Cek kesehatan anak — Klinik Sehat', category: 'kesehatan', type: 'out', amount: 275000 },
  { id: 18, date: '2026-11-14', desc: 'Makan malam — Ayam Geprek Sambal', category: 'makanan', type: 'out', amount: 132000 },
  { id: 19, date: '2026-11-15', desc: 'Langganan streaming (Netflix + Spotify)', category: 'hiburan', type: 'out', amount: 178000 },
  { id: 20, date: '2026-11-16', desc: 'Bensin mobil — Pertamina', category: 'transport', type: 'out', amount: 350000 },
  { id: 21, date: '2026-11-17', desc: 'Les privat matematika anak', category: 'pendidikan', type: 'out', amount: 400000 },
  { id: 22, date: '2026-11-18', desc: 'Belanja mingguan — Supermarket', category: 'belanja', type: 'out', amount: 598000 },
  { id: 23, date: '2026-11-19', desc: 'Obat & vitamin — Apotek Kimia Farma', category: 'kesehatan', type: 'out', amount: 142000 },
  { id: 24, date: '2026-11-20', desc: 'Iuran RT & keamanan', category: 'tagihan', type: 'out', amount: 150000 },
  { id: 25, date: '2026-11-21', desc: 'Makan siang — Sate Kambing Pak Harto', category: 'makanan', type: 'out', amount: 189000 },
  { id: 26, date: '2026-11-22', desc: 'Cuci mobil & parkir bulanan', category: 'transport', type: 'out', amount: 175000 },
  { id: 27, date: '2026-11-23', desc: 'Belanja mingguan — Pasar Tradisional', category: 'belanja', type: 'out', amount: 445000 },
  { id: 28, date: '2026-11-24', desc: 'Pulsa & paket data keluarga', category: 'tagihan', type: 'out', amount: 220000 },
  { id: 29, date: '2026-11-25', desc: 'Beli mainan edukatif anak', category: 'lainnya', type: 'out', amount: 165000 },
  { id: 30, date: '2026-11-26', desc: 'Makan pagi — Bubur Ayam Mang Ojo', category: 'makanan', type: 'out', amount: 64000 },
];
