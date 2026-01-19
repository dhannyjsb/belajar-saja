@echo off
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
if exist "%USERPROFILE%\Desktop\Daftar Nilai.lnk" del "%USERPROFILE%\Desktop\Daftar Nilai.lnk"
if exist "%USERPROFILE%\DaftarNilai" rmdir /s /q "%USERPROFILE%\DaftarNilai"
echo.
echo ✅ Aplikasi berhasil dihapus!
echo.

:exit
pause
