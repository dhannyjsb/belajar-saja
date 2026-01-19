# Sistem Nilai Siswa - Node.js

Website untuk mengelola daftar nilai siswa yang dibuat dengan Node.js, Express, dan SQLite.

## Fitur

- 📋 Menampilkan daftar nilai siswa
- ➕ Menambah nilai baru
- ✏️ Mengedit nilai yang sudah ada
- 🗑️ Menghapus nilai
- 📊 Statistik nilai (rata-rata, nilai tertinggi, total data)
- 📱 Responsive design
- 🎨 UI modern dengan animasi

## Teknologi

- **Backend**: Node.js + Express.js
- **Database**: SQLite3
- **Template Engine**: EJS
- **Frontend**: HTML5, CSS3, JavaScript
- **Icons**: Font Awesome

## Instalasi

1. Clone atau download project ini
2. Buka terminal di folder project
3. Install dependencies:

```bash
npm install
```

4. Jalankan aplikasi:

```bash
npm start
```

Atau untuk development (dengan auto-reload):

```bash
npm run dev
```

5. Buka browser dan akses: `http://localhost:3000`

## Struktur Project

```
├── views/                 # Template EJS
│   ├── index.ejs         # Halaman utama (daftar nilai)
│   ├── tambah.ejs        # Form tambah nilai
│   └── edit.ejs          # Form edit nilai
├── public/               # Static files
│   └── style.css         # Stylesheet
├── server.js             # Main application file
├── package.json          # Project configuration
└── nilai.db             # SQLite database (auto-generated)
```

## Endpoints

### Web Routes

- `GET /` - Halaman utama (daftar nilai)
- `GET /tambah` - Form tambah nilai
- `POST /tambah` - Proses tambah nilai
- `GET /edit/:id` - Form edit nilai
- `POST /edit/:id` - Proses update nilai
- `GET /hapus/:id` - Hapus nilai

### API Routes

- `GET /api/nilai` - Get all data nilai (JSON)

## Database Schema

```sql
CREATE TABLE nilai (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_siswa TEXT NOT NULL,
    mata_pelajaran TEXT NOT NULL,
    nilai INTEGER NOT NULL CHECK (nilai >= 0 AND nilai <= 100),
    keterangan TEXT,
    tanggal_input DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Fitur Validasi

- Nilai harus antara 0-100
- Semua field wajib diisi (kecuali keterangan)
- Otomatis menampilkan grade (A/B/C/D) berdasarkan nilai
- Konfirmasi sebelum menghapus data

## Grading System

- **A (85-100)**: Sangat Baik
- **B (75-84)**: Baik
- **C (65-74)**: Cukup
- **D (0-64)**: Kurang

## Mata Pelajaran

- Matematika
- Bahasa Indonesia
- Bahasa Inggris
- Fisika
- Kimia
- Biologi
- Sejarah
- Geografi
- Ekonomi
- Sosiologi
- Seni Budaya
- Pendidikan Jasmani
- Teknologi Informasi

## Data Sample

Aplikasi akan otomatis menambahkan data sample saat pertama kali dijalankan untuk memudahkan testing.

## Dependencies

```json
{
  "express": "^4.18.2",
  "ejs": "^3.1.9",
  "body-parser": "^1.20.2",
  "sqlite3": "^5.1.6"
}
```

## Development

Untuk development, gunakan:

```bash
npm run dev
```

Ini akan menggunakan nodemon untuk auto-reload saat ada perubahan file.

## License

MIT License
