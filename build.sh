#!/bin/bash

echo "================================================"
echo "   SISTEM NILAI SISWA - BUILD SCRIPT"
echo "================================================"
echo

echo "[1/5] Installing build dependencies..."
npm install

echo
echo "[2/5] Building executable files..."
npm run build-all

echo
echo "[3/5] Creating installer scripts..."
npm run package

echo
echo "[4/5] Copying files to distribution folder..."
mkdir -p release

echo "Copying Linux files..."
cp dist/daftar-nilai-app-linux release/
cp -r views release/
cp -r public release/
cp -r installer release/
cp README.md release/
cp Dockerfile release/
cp docker-compose.yml release/

echo
echo "[5/5] Creating distribution archive..."
cd release
tar -czf ../SistemNilaiSiswa-v1.0.0-Linux.tar.gz *
cd ..

echo
echo "✅ Build selesai!"
echo
echo "📦 File distribusi:"
echo "   - SistemNilaiSiswa-v1.0.0-Linux.tar.gz"
echo
echo "📁 Folder release berisi:"
echo "   - daftar-nilai-app-linux (Aplikasi utama)"
echo "   - installer/ (Script installer/uninstaller)"
echo "   - views/ (Template halaman)"
echo "   - public/ (Asset CSS/JS)"
echo "   - README.md (Dokumentasi)"
echo "   - Dockerfile & docker-compose.yml (untuk Docker)"
echo

read -p "Tekan ENTER untuk melanjutkan..."