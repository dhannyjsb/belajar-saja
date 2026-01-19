# Panduan Distribusi - Sistem Nilai Siswa

## 🚀 Opsi Distribusi

### 1. **Executable Binary (Recommended)**

Menggunakan PKG untuk membuat executable standalone:

```bash
# Install dependencies
npm install

# Build untuk semua platform
npm run build-all

# Atau build untuk platform specific:
npm run build-win    # Windows
npm run build-linux  # Linux
npm run build-mac    # macOS
```

**Hasil:** File executable yang tidak memerlukan Node.js di komputer target.

### 2. **Installer Package**

Membuat installer lengkap dengan script otomatis:

```bash
# Windows
build.bat

# Linux/macOS
./build.sh
```

**Hasil:**

- `SistemNilaiSiswa-v1.0.0-Windows.zip`
- `SistemNilaiSiswa-v1.0.0-Linux.tar.gz`

### 3. **Docker Container**

Distribusi menggunakan Docker:

```bash
# Build image
npm run docker-build

# Run dengan Docker
npm run docker-run

# Atau menggunakan docker-compose
docker-compose up
```

**Hasil:** Container yang bisa dijalankan di mana saja yang support Docker.

### 4. **Portable Version**

Versi portable tanpa instalasi:

1. Copy folder aplikasi
2. Jalankan `portable-launcher.bat` (Windows)
3. Data tersimpan di folder aplikasi

---

## 📦 Struktur Distribusi

### Windows Package:

```
SistemNilaiSiswa-v1.0.0-Windows.zip
├── daftar-nilai-app-win.exe    # Aplikasi utama
├── installer/
│   ├── install-windows.bat     # Installer
│   ├── uninstall-windows.bat   # Uninstaller
│   └── portable-launcher.bat   # Launcher portable
├── views/                      # Template halaman
├── public/                     # Asset CSS/JS
├── README.md                   # Dokumentasi
├── Dockerfile                  # Docker config
└── docker-compose.yml          # Docker Compose
```

### Linux Package:

```
SistemNilaiSiswa-v1.0.0-Linux.tar.gz
├── daftar-nilai-app-linux      # Aplikasi utama
├── installer/
│   ├── install-linux.sh        # Installer
│   └── uninstall-linux.sh      # Uninstaller
├── views/                      # Template halaman
├── public/                     # Asset CSS/JS
├── README.md                   # Dokumentasi
├── Dockerfile                  # Docker config
└── docker-compose.yml          # Docker Compose
```

---

## 🔧 Cara Instalasi untuk End User

### Windows:

1. **Installer Mode:**
   - Extract zip file
   - Jalankan `installer/install-windows.bat`
   - Aplikasi terinstall di `%USERPROFILE%\DaftarNilai`
   - Shortcut otomatis dibuat di Desktop

2. **Portable Mode:**
   - Extract zip file
   - Jalankan `installer/portable-launcher.bat`
   - Tidak ada instalasi, langsung jalan

### Linux:

1. **Installer Mode:**

   ```bash
   tar -xzf SistemNilaiSiswa-v1.0.0-Linux.tar.gz
   cd release
   ./installer/install-linux.sh
   ```

2. **Manual Mode:**
   ```bash
   chmod +x daftar-nilai-app-linux
   ./daftar-nilai-app-linux
   ```

### Docker:

```bash
# Download docker-compose.yml
docker-compose up -d
```

---

## 🌐 Akses Aplikasi

- **Local:** http://localhost:3000
- **Network:** http://[IP-ADDRESS]:3000
- **Docker:** http://localhost:3000

---

## 📋 Requirements

### Executable Version:

- ✅ **Tidak perlu Node.js**
- ✅ **Tidak perlu dependencies**
- ✅ **Single file executable**

### Docker Version:

- 🐳 Docker Desktop / Docker Engine
- 📦 Docker Compose (optional)

### Source Code Version:

- 📦 Node.js 16+
- 📊 NPM / Yarn

---

## 🔒 Data & Database

- **Database:** SQLite (nilai.db)
- **Location:**
  - Installer: `%USERPROFILE%\DaftarNilai\` (Windows) atau `$HOME/DaftarNilai/` (Linux)
  - Portable: Folder aplikasi
  - Docker: Volume mount

---

## 🚑 Troubleshooting

### Jika aplikasi tidak bisa dibuka:

1. **Windows:** Jalankan sebagai Administrator
2. **Linux:** Check permission dengan `chmod +x`
3. **Port conflict:** Ubah PORT di environment variable

### Jika database error:

1. Check permission folder
2. Pastikan SQLite tersedia
3. Reset database dengan hapus file `nilai.db`

### Jika browser tidak terbuka otomatis:

- Buka manual: http://localhost:3000
- Set environment: `NO_OPEN=true`

---

## 📞 Support

Untuk bantuan, buka issue di repository atau contact developer.

**Build:** v1.0.0  
**Platform:** Windows, Linux, macOS, Docker  
**License:** MIT
