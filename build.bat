@echo off
title Sistem Nilai Siswa - Build & Package
echo.
echo ================================================
echo    SISTEM NILAI SISWA - BUILD SCRIPT
echo ================================================
echo.

echo [1/5] Installing build dependencies...
call npm install

echo.
echo [2/5] Building executable files...
call npm run build-all

echo.
echo [3/5] Creating installer scripts...
call npm run package

echo.
echo [4/5] Copying files to distribution folder...
if not exist "release" mkdir "release"

echo Copying Windows files...
copy "dist\daftar-nilai-app-win.exe" "release\" >nul
xcopy "views" "release\views\" /E /I /Q >nul
xcopy "public" "release\public\" /E /I /Q >nul
xcopy "installer" "release\installer\" /E /I /Q >nul
copy "README.md" "release\" >nul
copy "Dockerfile" "release\" >nul
copy "docker-compose.yml" "release\" >nul

echo.
echo [5/5] Creating distribution archive...
powershell Compress-Archive -Path "release\*" -DestinationPath "SistemNilaiSiswa-v1.0.0-Windows.zip" -Force

echo.
echo ✅ Build selesai!
echo.
echo 📦 File distribusi:
echo    - SistemNilaiSiswa-v1.0.0-Windows.zip
echo.
echo 📁 Folder release berisi:
echo    - daftar-nilai-app-win.exe (Aplikasi utama)
echo    - installer\ (Script installer/uninstaller)
echo    - views\ (Template halaman)
echo    - public\ (Asset CSS/JS)
echo    - README.md (Dokumentasi)
echo    - Dockerfile & docker-compose.yml (untuk Docker)
echo.
pause