@echo off
echo ========================================
echo MEMBERSIHKAN PROJECT UNTUK SERVER
echo ========================================
echo.

echo [1/6] Menghapus node_modules...
if exist "node_modules" (
    rmdir /s /q "node_modules"
    echo ✓ node_modules dihapus
) else (
    echo - node_modules tidak ada
)
echo.

echo [2/6] Menghapus .next...
if exist ".next" (
    rmdir /s /q ".next"
    echo ✓ .next dihapus
) else (
    echo - .next tidak ada
)
echo.

echo [3/6] Menghapus .git (optional)...
set /p hapus_git="Hapus folder .git? (y/n): "
if /i "%hapus_git%"=="y" (
    if exist ".git" (
        rmdir /s /q ".git"
        echo ✓ .git dihapus
    ) else (
        echo - .git tidak ada
    )
) else (
    echo - .git dipertahankan
)
echo.

echo [4/6] Menghapus file debug/test...
del /q check-*.js 2>nul
del /q create-*.js 2>nul
del /q test-*.js 2>nul
del /q *.tsbuildinfo 2>nul
echo ✓ File debug/test dihapus
echo.

echo [5/6] Menghapus file .env (keamanan)...
if exist ".env" (
    del /q ".env"
    echo ✓ .env dihapus
) else (
    echo - .env tidak ada
)
if exist ".env.local" (
    del /q ".env.local"
    echo ✓ .env.local dihapus
) else (
    echo - .env.local tidak ada
)
echo.

echo [6/6] Membuat .env.example...
if not exist ".env.example" (
    (
        echo # Database
        echo DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DATABASE_NAME"
        echo.
        echo # NextAuth
        echo NEXTAUTH_SECRET="GANTI_DENGAN_RANDOM_STRING"
        echo NEXTAUTH_URL="http://IP_SERVER:3000"
        echo.
        echo # Environment
        echo NODE_ENV="production"
    ) > .env.example
    echo ✓ .env.example dibuat
) else (
    echo - .env.example sudah ada
)
echo.

echo ========================================
echo SELESAI!
echo ========================================
echo.
echo Project sudah siap diupload ke server!
echo.
echo Ukuran folder sekarang:
for /f "tokens=3" %%a in ('dir /s /-c ^| find "bytes"') do set size=%%a
echo Total: %size% bytes
echo.
echo Langkah selanjutnya:
echo 1. Compress folder ini jadi ZIP (optional, tapi lebih cepat)
echo 2. Upload ke server pakai WinSCP
echo 3. Di server, jalankan: npm install
echo 4. Buat file .env baru di server
echo 5. Jalankan: npx prisma generate
echo 6. Jalankan: npx prisma db push
echo 7. Jalankan: npm run build
echo 8. Jalankan: pm2 start npm --name "absen-nilai" -- start
echo.
pause
