@echo off
title Sistem Nilai Siswa - Installer
echo.
echo ================================================
echo    SISTEM NILAI SISWA v1.0.0
echo    Installer untuk Windows
echo ================================================
echo.

echo [1/4] Membuat direktori aplikasi...
if not exist "%USERPROFILE%\DaftarNilai" mkdir "%USERPROFILE%\DaftarNilai"

echo [2/4] Menyalin file aplikasi...
copy "daftar-nilai-app.exe" "%USERPROFILE%\DaftarNilai\" >nul
copy "views" "%USERPROFILE%\DaftarNilai\views\" /E /I >nul
copy "public" "%USERPROFILE%\DaftarNilai\public\" /E /I >nul
copy "README.md" "%USERPROFILE%\DaftarNilai\" >nul

echo [3/4] Membuat shortcut desktop...
echo Set oWS = WScript.CreateObject("WScript.Shell") > "%TEMP%\CreateShortcut.vbs"
echo sLinkFile = "%USERPROFILE%\Desktop\Daftar Nilai.lnk" >> "%TEMP%\CreateShortcut.vbs"
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> "%TEMP%\CreateShortcut.vbs"
echo oLink.TargetPath = "%USERPROFILE%\DaftarNilai\daftar-nilai-app.exe" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.WorkingDirectory = "%USERPROFILE%\DaftarNilai" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.Description = "Sistem Nilai Siswa" >> "%TEMP%\CreateShortcut.vbs"
echo oLink.Save >> "%TEMP%\CreateShortcut.vbs"
cscript "%TEMP%\CreateShortcut.vbs" >nul
del "%TEMP%\CreateShortcut.vbs"

echo [4/4] Membuat launcher batch...
echo @echo off > "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo title Sistem Nilai Siswa >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo cd /d "%USERPROFILE%\DaftarNilai" >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo echo Memulai Sistem Nilai Siswa... >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo echo Silakan tunggu browser terbuka otomatis. >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo echo. >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"
echo "daftar-nilai-app.exe" >> "%USERPROFILE%\DaftarNilai\Start Daftar Nilai.bat"

echo.
echo ✅ Instalasi selesai!
echo.
echo 📍 Lokasi aplikasi: %USERPROFILE%\DaftarNilai
echo 🖥️  Shortcut desktop: Daftar Nilai
echo 🚀 Untuk menjalankan: Klik shortcut atau jalankan "daftar-nilai-app.exe"
echo.
echo Tekan tombol apapun untuk melanjutkan...
pause >nul
