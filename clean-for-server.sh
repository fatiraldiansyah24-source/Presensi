#!/bin/bash

echo "========================================"
echo "MEMBERSIHKAN PROJECT UNTUK SERVER"
echo "========================================"
echo ""

echo "[1/6] Menghapus node_modules..."
if [ -d "node_modules" ]; then
    rm -rf node_modules
    echo "✓ node_modules dihapus"
else
    echo "- node_modules tidak ada"
fi
echo ""

echo "[2/6] Menghapus .next..."
if [ -d ".next" ]; then
    rm -rf .next
    echo "✓ .next dihapus"
else
    echo "- .next tidak ada"
fi
echo ""

echo "[3/6] Menghapus .git (optional)..."
read -p "Hapus folder .git? (y/n): " hapus_git
if [ "$hapus_git" = "y" ] || [ "$hapus_git" = "Y" ]; then
    if [ -d ".git" ]; then
        rm -rf .git
        echo "✓ .git dihapus"
    else
        echo "- .git tidak ada"
    fi
else
    echo "- .git dipertahankan"
fi
echo ""

echo "[4/6] Menghapus file debug/test..."
rm -f check-*.js create-*.js test-*.js *.tsbuildinfo 2>/dev/null
echo "✓ File debug/test dihapus"
echo ""

echo "[5/6] Menghapus file .env (keamanan)..."
if [ -f ".env" ]; then
    rm -f .env
    echo "✓ .env dihapus"
else
    echo "- .env tidak ada"
fi
if [ -f ".env.local" ]; then
    rm -f .env.local
    echo "✓ .env.local dihapus"
else
    echo "- .env.local tidak ada"
fi
echo ""

echo "[6/6] Membuat .env.example..."
if [ ! -f ".env.example" ]; then
    cat > .env.example << 'EOF'
# Database
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DATABASE_NAME"

# NextAuth
NEXTAUTH_SECRET="GANTI_DENGAN_RANDOM_STRING"
NEXTAUTH_URL="http://IP_SERVER:3000"

# Environment
NODE_ENV="production"
EOF
    echo "✓ .env.example dibuat"
else
    echo "- .env.example sudah ada"
fi
echo ""

echo "========================================"
echo "SELESAI!"
echo "========================================"
echo ""
echo "Project sudah siap diupload ke server!"
echo ""
echo "Ukuran folder sekarang:"
du -sh . 2>/dev/null || echo "Tidak bisa menghitung ukuran"
echo ""
echo "Langkah selanjutnya:"
echo "1. Compress folder ini jadi ZIP (optional, tapi lebih cepat)"
echo "2. Upload ke server pakai WinSCP atau scp"
echo "3. Di server, jalankan: npm install"
echo "4. Buat file .env baru di server"
echo "5. Jalankan: npx prisma generate"
echo "6. Jalankan: npx prisma db push"
echo "7. Jalankan: npm run build"
echo "8. Jalankan: pm2 start npm --name 'absen-nilai' -- start"
echo ""
