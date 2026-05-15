# CARA RAPIHKAN PROJECT UNTUK UPLOAD KE SERVER

## LANGKAH 1: HAPUS FILE YANG GAK PERLU

### A. HAPUS FOLDER BESAR (WAJIB!)
Folder ini akan di-generate ulang di server, jadi **JANGAN DIUPLOAD**:

```
❌ node_modules/     (ukuran: 200-500 MB)
❌ .next/            (ukuran: 50-100 MB)
❌ .git/             (ukuran: bervariasi, optional)
```

### B. HAPUS FILE DEBUG/TEST (OPTIONAL)
File-file ini cuma untuk development, gak perlu di server:

```
❌ check-delete-jadwal.js
❌ check-jadwal.js
❌ check-martin.js
❌ check-nilai-now.js
❌ check-siswa-jadwal-match.js
❌ create-all-jadwal.js
❌ create-jadwal-tjkt.js
❌ test-delete-jadwal.js
❌ clean-restart.bat
❌ *.tsbuildinfo
```

### C. HAPUS FILE DOKUMENTASI DEVELOPMENT (OPTIONAL)
File-file ini cuma untuk dokumentasi development:

```
❌ 409_ERROR_EXPLANATION.md
❌ AUDIT_REPORT.md
❌ BUG_FIX_REPORT.md
❌ CALENDAR_VIEW_UPDATE.md
❌ CARA_TEST_DELETE.md
❌ DEBUG_DELETE_JADWAL.md
❌ DEPLOYMENT_GUIDE.md
❌ FIX_JURUSAN_RELASI.md
❌ JURUSAN_NOMOR_SEPARATION_UPDATE.md
❌ MOBILE_RESPONSIVE_UPDATE.md
❌ SYSTEM_REQUIREMENTS.md
❌ SYSTEM_REQUIREMENTS_SIMPLE.md
❌ TROUBLESHOOTING.md
```

**CATATAN:** File dokumentasi boleh dihapus atau dipindah ke folder `docs/` kalau mau tetap disimpan.

---

## LANGKAH 2: GUNAKAN SCRIPT OTOMATIS

### WINDOWS (PowerShell)
Jalankan script `clean-for-server.bat`:
```batch
clean-for-server.bat
```

### LINUX/MAC
Jalankan script `clean-for-server.sh`:
```bash
chmod +x clean-for-server.sh
./clean-for-server.sh
```

---

## LANGKAH 3: STRUKTUR FOLDER YANG DIUPLOAD

Setelah dibersihkan, struktur folder yang **HARUS DIUPLOAD**:

```
absen-nilai2/
├── app/                    ✅ (folder aplikasi)
├── lib/                    ✅ (library/utilities)
├── prisma/                 ✅ (database schema)
│   └── schema.prisma       ✅ (PENTING!)
├── public/                 ✅ (static files)
├── scripts/                ✅ (optional)
├── .env.example            ✅ (template env)
├── .gitignore              ✅
├── middleware.ts           ✅
├── next-auth.d.ts          ✅
├── next.config.ts          ✅
├── package.json            ✅ (PENTING!)
├── package-lock.json       ✅ (PENTING!)
├── postcss.config.mjs      ✅
├── prisma.config.ts        ✅
├── README.md               ✅
└── tsconfig.json           ✅

JANGAN UPLOAD:
├── node_modules/           ❌ (install ulang di server)
├── .next/                  ❌ (build ulang di server)
├── .git/                   ❌ (optional, tergantung kebutuhan)
├── .env                    ❌ (buat baru di server)
├── .env.local              ❌ (buat baru di server)
└── *.tsbuildinfo           ❌ (cache TypeScript)
```

---

## LANGKAH 4: PERSIAPAN FILE .env

### A. BUAT FILE .env.example (TEMPLATE)
File ini akan diupload sebagai template:

```env
# Database
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DATABASE_NAME"

# NextAuth
NEXTAUTH_SECRET="GANTI_DENGAN_RANDOM_STRING"
NEXTAUTH_URL="http://IP_SERVER:3000"

# Environment
NODE_ENV="production"
```

### B. JANGAN UPLOAD FILE .env ASLI!
File `.env` dan `.env.local` berisi password, **JANGAN DIUPLOAD**!

Nanti buat baru di server dengan data yang sesuai.

---

## LANGKAH 5: UKURAN FOLDER

### SEBELUM DIBERSIHKAN:
```
Total: ~500-800 MB
├── node_modules/    ~300-500 MB
├── .next/           ~50-100 MB
├── .git/            ~10-50 MB
└── source code      ~10-20 MB
```

### SETELAH DIBERSIHKAN:
```
Total: ~10-20 MB
└── source code only ~10-20 MB
```

**Upload jadi 50x lebih cepat!** 🚀

---

## LANGKAH 6: CARA UPLOAD KE SERVER

### PAKAI WINSCP:
1. Bersihkan project dulu (hapus `node_modules/`, `.next/`, dll)
2. Buka WinSCP, connect ke server
3. Upload folder `absen-nilai2` ke `/var/www/`
4. Tunggu sampai selesai (~5-10 menit untuk 10-20 MB)

### PAKAI ZIP (LEBIH CEPAT):
1. Bersihkan project dulu
2. Compress folder `absen-nilai2` jadi `absen-nilai2.zip`
3. Upload file ZIP pakai WinSCP (~2-3 menit)
4. SSH ke server, extract:
   ```bash
   cd /var/www
   unzip absen-nilai2.zip
   ```

---

## LANGKAH 7: SETUP DI SERVER

Setelah upload, jalankan di server:

```bash
cd /var/www/absen-nilai2

# Install dependencies
npm install

# Buat file .env (copy dari .env.example)
cp .env.example .env
nano .env
# Edit sesuai konfigurasi server

# Generate Prisma
npx prisma generate

# Push database schema
npx prisma db push

# Build project
npm run build

# Jalankan dengan PM2
pm2 start npm --name "absen-nilai" -- start
pm2 save
```

---

## CHECKLIST SEBELUM UPLOAD

- [ ] Folder `node_modules/` sudah dihapus
- [ ] Folder `.next/` sudah dihapus
- [ ] File `.env` dan `.env.local` sudah dihapus
- [ ] File `*.tsbuildinfo` sudah dihapus
- [ ] File debug/test (*.js di root) sudah dihapus (optional)
- [ ] File `.env.example` sudah dibuat
- [ ] Ukuran folder sudah kecil (~10-20 MB)
- [ ] Siap diupload ke server!

---

## TIPS

1. **Compress jadi ZIP** sebelum upload = lebih cepat
2. **Jangan upload .env** = keamanan
3. **Hapus node_modules** = hemat bandwidth
4. **Backup dulu** sebelum hapus apapun
5. **Test di local** sebelum upload ke server

---

Selesai! Project sudah siap diupload ke server dengan ukuran minimal! 🚀
