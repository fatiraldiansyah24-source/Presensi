# SISTEM ABSENSI DAN NILAI SEKOLAH

Aplikasi web untuk manajemen absensi dan nilai siswa berbasis Next.js, TypeScript, dan MySQL.

## 🚀 FITUR UTAMA

### 👨‍💼 ADMIN
- Kelola user (guru & siswa)
- Kelola jurusan dan kelas
- Lihat semua data sistem

### 👨‍🏫 GURU
- Input absensi siswa per kelas
- Input dan kelola nilai siswa
- Kelola jadwal mengajar
- Kelola data siswa
- Lihat rekapan lengkap siswa

### 👨‍🎓 SISWA
- Lihat absensi sendiri
- Lihat nilai sendiri
- Lihat jadwal pelajaran
- Notifikasi jadwal real-time
- Lihat profil

---

## 📋 TEKNOLOGI

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, NextAuth.js
- **Database:** MySQL 8.0, Prisma ORM
- **Deployment:** PM2, Nginx, Debian 12

---

## 📦 INSTALASI

### PERSIAPAN
```bash
# Clone atau download project
git clone <repository-url>
cd absen-nilai2

# Install dependencies
npm install
```

### SETUP DATABASE
```bash
# Buat database MySQL
mysql -u root -p
CREATE DATABASE absen_nilai;
CREATE USER 'absen_user'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON absen_nilai.* TO 'absen_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Copy .env.example jadi .env
cp .env.example .env

# Edit .env sesuai konfigurasi database
nano .env
```

### SETUP PRISMA
```bash
# Generate Prisma Client
npx prisma generate

# Push schema ke database
npx prisma db push
```

### JALANKAN APLIKASI

#### Development
```bash
npm run dev
# Buka: http://localhost:3000
```

#### Production
```bash
# Build
npm run build

# Start
npm start

# Atau pakai PM2
pm2 start npm --name "absen-nilai" -- start
```

---

## 🖥️ DEPLOYMENT KE SERVER

### PERSIAPAN PROJECT
```bash
# Jalankan script pembersihan
# Windows:
clean-for-server.bat

# Linux/Mac:
chmod +x clean-for-server.sh
./clean-for-server.sh
```

### UPLOAD KE SERVER
1. Upload project ke server pakai WinSCP/SCP
2. Letakkan di `/var/www/absen-nilai2`

### SETUP DI SERVER
```bash
# SSH ke server
ssh user@server-ip

# Masuk ke folder project
cd /var/www/absen-nilai2

# Install dependencies
npm install

# Setup .env
cp .env.example .env
nano .env
# Edit sesuai konfigurasi server

# Generate Prisma
npx prisma generate
npx prisma db push

# Build
npm run build

# Jalankan dengan PM2
pm2 start npm --name "absen-nilai" -- start
pm2 startup
pm2 save
```

**Dokumentasi lengkap:** Lihat `PREPARE_FOR_SERVER.md`

---

## 📁 STRUKTUR PROJECT

```
absen-nilai2/
├── app/                    # Next.js App Router
│   ├── api/                # API Routes
│   ├── components/         # React Components
│   ├── dashboard/          # Dashboard Pages
│   └── login/              # Login Page
├── lib/                    # Utilities
├── prisma/                 # Database Schema
├── public/                 # Static Files
├── .env.example            # Template Environment
├── package.json            # Dependencies
└── README.md               # File ini
```

**Dokumentasi lengkap:** Lihat `STRUKTUR_PROJECT.md`

---

## 🔐 DEFAULT LOGIN

Setelah instalasi, buat user admin manual di database atau lewat API.

**Contoh:**
- Username: `admin`
- Password: `admin123`
- Role: `ADMIN`

---

## 📚 DOKUMENTASI

- `README.md` - Dokumentasi utama (file ini)
- `PREPARE_FOR_SERVER.md` - Panduan persiapan upload ke server
- `STRUKTUR_PROJECT.md` - Struktur folder dan teknologi
- `.env.example` - Template environment variables

---

## 🛠️ PERINTAH BERGUNA

```bash
# Development
npm run dev              # Jalankan development server
npm run build            # Build untuk production
npm start                # Jalankan production server

# Database
npx prisma generate      # Generate Prisma Client
npx prisma db push       # Push schema ke database
npx prisma studio        # Buka Prisma Studio (GUI database)

# PM2 (Production)
pm2 start npm --name "absen-nilai" -- start
pm2 status               # Cek status
pm2 logs absen-nilai     # Lihat log
pm2 restart absen-nilai  # Restart
pm2 stop absen-nilai     # Stop
```

---

## 🐛 TROUBLESHOOTING

### Error: "Cannot connect to database"
- Cek `DATABASE_URL` di `.env`
- Cek MySQL service: `sudo systemctl status mysql`
- Cek user dan password database

### Error: "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port 3000 already in use"
```bash
# Cari proses
lsof -i :3000

# Kill proses
kill -9 [PID]
```

---

## 📝 LICENSE

Proprietary - Sistem Absensi dan Nilai Sekolah

---

## 👥 DEVELOPER

Tim Absen-Nilai

---

## 📞 SUPPORT

Untuk pertanyaan atau issue, hubungi developer atau buat issue di repository.

---

**Version:** 2.0  
**Last Updated:** 2024
