#!/bin/bash
echo "================================================"
echo "   SISTEM NILAI SISWA v1.0.0"
echo "   Installer untuk Linux"
echo "================================================"
echo

echo "[1/4] Membuat direktori aplikasi..."
mkdir -p "$HOME/DaftarNilai"

echo "[2/4] Menyalin file aplikasi..."
cp "daftar-nilai-app" "$HOME/DaftarNilai/"
cp -r views "$HOME/DaftarNilai/"
cp -r public "$HOME/DaftarNilai/"
cp README.md "$HOME/DaftarNilai/"

echo "[3/4] Memberikan permission execute..."
chmod +x "$HOME/DaftarNilai/daftar-nilai-app"

echo "[4/4] Membuat launcher script..."
cat > "$HOME/DaftarNilai/start-daftar-nilai.sh" << EOF
#!/bin/bash
cd "$HOME/DaftarNilai"
echo "Memulai Sistem Nilai Siswa..."
echo "Silakan tunggu browser terbuka otomatis."
echo
./daftar-nilai-app
EOF
chmod +x "$HOME/DaftarNilai/start-daftar-nilai.sh"

# Create desktop entry (if desktop environment available)
if [ -d "$HOME/Desktop" ]; then
    cat > "$HOME/Desktop/Daftar Nilai.desktop" << EOF
[Desktop Entry]
Version=1.0
Type=Application
Name=Daftar Nilai
Comment=Sistem Nilai Siswa
Exec=$HOME/DaftarNilai/start-daftar-nilai.sh
Icon=application-x-executable
Terminal=true
Categories=Application;Education;
EOF
    chmod +x "$HOME/Desktop/Daftar Nilai.desktop"
fi

echo
echo "✅ Instalasi selesai!"
echo
echo "📍 Lokasi aplikasi: $HOME/DaftarNilai"
echo "🖥️  Shortcut desktop: Daftar Nilai.desktop"
echo "🚀 Untuk menjalankan: ./start-daftar-nilai.sh"
echo

read -p "Tekan ENTER untuk melanjutkan..."
