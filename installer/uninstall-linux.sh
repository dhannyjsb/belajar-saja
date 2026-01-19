#!/bin/bash
echo "================================================"
echo "   SISTEM NILAI SISWA - UNINSTALLER"
echo "================================================"
echo
read -p "Yakin ingin menghapus aplikasi? (y/N): " confirm
if [[ $confirm == [yY] || $confirm == [yY][eE][sS] ]]; then
    echo
    echo "Menghapus aplikasi..."
    rm -rf "$HOME/DaftarNilai"
    rm -f "$HOME/Desktop/Daftar Nilai.desktop"
    echo
    echo "✅ Aplikasi berhasil dihapus!"
    echo
fi
read -p "Tekan ENTER untuk melanjutkan..."
