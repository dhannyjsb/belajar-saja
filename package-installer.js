const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🔨 Membuat installer untuk aplikasi Daftar Nilai...\n");

const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
const appName = packageJson.name;
const version = packageJson.version;

// Create installer directory
const installerDir = "installer";
if (!fs.existsSync(installerDir)) {
  fs.mkdirSync(installerDir);
}

// Windows installer script
const windowsInstaller = `@echo off
title Sistem Nilai Siswa - Installer
echo.
echo ================================================
echo    SISTEM NILAI SISWA v${version}
echo    Installer untuk Windows
echo ================================================
echo.

echo [1/4] Membuat direktori aplikasi...
if not exist "%USERPROFILE%\\DaftarNilai" mkdir "%USERPROFILE%\\DaftarNilai"

echo [2/4] Menyalin file aplikasi...
copy "${appName}.exe" "%USERPROFILE%\\DaftarNilai\\" >nul
copy "views" "%USERPROFILE%\\DaftarNilai\\views\\" /E /I >nul
copy "public" "%USERPROFILE%\\DaftarNilai\\public\\" /E /I >nul
copy "README.md" "%USERPROFILE%\\DaftarNilai\\" >nul

echo [3/4] Membuat shortcut desktop...
echo Set oWS = WScript.CreateObject("WScript.Shell") > "%TEMP%\\CreateShortcut.vbs"
echo sLinkFile = "%USERPROFILE%\\Desktop\\Daftar Nilai.lnk" >> "%TEMP%\\CreateShortcut.vbs"
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> "%TEMP%\\CreateShortcut.vbs"
echo oLink.TargetPath = "%USERPROFILE%\\DaftarNilai\\${appName}.exe" >> "%TEMP%\\CreateShortcut.vbs"
echo oLink.WorkingDirectory = "%USERPROFILE%\\DaftarNilai" >> "%TEMP%\\CreateShortcut.vbs"
echo oLink.Description = "Sistem Nilai Siswa" >> "%TEMP%\\CreateShortcut.vbs"
echo oLink.Save >> "%TEMP%\\CreateShortcut.vbs"
cscript "%TEMP%\\CreateShortcut.vbs" >nul
del "%TEMP%\\CreateShortcut.vbs"

echo [4/4] Membuat launcher batch...
echo @echo off > "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo title Sistem Nilai Siswa >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo cd /d "%USERPROFILE%\\DaftarNilai" >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo echo Memulai Sistem Nilai Siswa... >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo echo Silakan tunggu browser terbuka otomatis. >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo echo. >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"
echo "${appName}.exe" >> "%USERPROFILE%\\DaftarNilai\\Start Daftar Nilai.bat"

echo.
echo ✅ Instalasi selesai!
echo.
echo 📍 Lokasi aplikasi: %USERPROFILE%\\DaftarNilai
echo 🖥️  Shortcut desktop: Daftar Nilai
echo 🚀 Untuk menjalankan: Klik shortcut atau jalankan "${appName}.exe"
echo.
echo Tekan tombol apapun untuk melanjutkan...
pause >nul
`;

// Linux installer script
const linuxInstaller = `#!/bin/bash
echo "================================================"
echo "   SISTEM NILAI SISWA v${version}"
echo "   Installer untuk Linux"
echo "================================================"
echo

echo "[1/4] Membuat direktori aplikasi..."
mkdir -p "$HOME/DaftarNilai"

echo "[2/4] Menyalin file aplikasi..."
cp "${appName}" "$HOME/DaftarNilai/"
cp -r views "$HOME/DaftarNilai/"
cp -r public "$HOME/DaftarNilai/"
cp README.md "$HOME/DaftarNilai/"

echo "[3/4] Memberikan permission execute..."
chmod +x "$HOME/DaftarNilai/${appName}"

echo "[4/4] Membuat launcher script..."
cat > "$HOME/DaftarNilai/start-daftar-nilai.sh" << EOF
#!/bin/bash
cd "\$HOME/DaftarNilai"
echo "Memulai Sistem Nilai Siswa..."
echo "Silakan tunggu browser terbuka otomatis."
echo
./${appName}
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
`;

// Write installer scripts
fs.writeFileSync(
  path.join(installerDir, "install-windows.bat"),
  windowsInstaller,
);
fs.writeFileSync(path.join(installerDir, "install-linux.sh"), linuxInstaller);
fs.chmodSync(path.join(installerDir, "install-linux.sh"), "755");

// Create uninstaller
const windowsUninstaller = `@echo off
title Sistem Nilai Siswa - Uninstaller
echo.
echo ================================================
echo    SISTEM NILAI SISWA - UNINSTALLER
echo ================================================
echo.
set /p confirm="Yakin ingin menghapus aplikasi? (Y/N): "
if /i "%confirm%"=="Y" goto uninstall
goto exit

:uninstall
echo.
echo Menghapus aplikasi...
if exist "%USERPROFILE%\\Desktop\\Daftar Nilai.lnk" del "%USERPROFILE%\\Desktop\\Daftar Nilai.lnk"
if exist "%USERPROFILE%\\DaftarNilai" rmdir /s /q "%USERPROFILE%\\DaftarNilai"
echo.
echo ✅ Aplikasi berhasil dihapus!
echo.

:exit
pause
`;

const linuxUninstaller = `#!/bin/bash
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
`;

fs.writeFileSync(
  path.join(installerDir, "uninstall-windows.bat"),
  windowsUninstaller,
);
fs.writeFileSync(
  path.join(installerDir, "uninstall-linux.sh"),
  linuxUninstaller,
);
fs.chmodSync(path.join(installerDir, "uninstall-linux.sh"), "755");

// Create portable launcher
const portableLauncher = `@echo off
title Sistem Nilai Siswa (Portable)
echo.
echo ================================================
echo    SISTEM NILAI SISWA (PORTABLE)
echo ================================================
echo.
echo Memulai aplikasi...
echo Silakan tunggu browser terbuka otomatis.
echo.
echo 📍 Mode Portable: Data disimpan di folder ini
echo 🛑 Untuk menutup: Tekan Ctrl+C di window ini
echo.
"${appName}.exe"
pause
`;

fs.writeFileSync(
  path.join(installerDir, "portable-launcher.bat"),
  portableLauncher,
);

console.log("✅ Installer scripts berhasil dibuat!");
console.log("📁 Lokasi: ./installer/");
console.log("");
console.log("📦 File installer:");
console.log("   - install-windows.bat (Installer Windows)");
console.log("   - install-linux.sh (Installer Linux)");
console.log("   - uninstall-windows.bat (Uninstaller Windows)");
console.log("   - uninstall-linux.sh (Uninstaller Linux)");
console.log("   - portable-launcher.bat (Launcher Portable)");
