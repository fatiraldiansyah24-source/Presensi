# STRUKTUR PROJECT ABSEN-NILAI

## STRUKTUR FOLDER

```
absen-nilai2/
│
├── app/                          # Aplikasi Next.js (App Router)
│   ├── api/                      # API Routes
│   │   ├── absen/                # API Absensi
│   │   ├── admin/                # API Admin
│   │   ├── auth/                 # API Authentication (NextAuth)
│   │   ├── dashboard/            # API Dashboard
│   │   ├── jadwal/               # API Jadwal
│   │   ├── jurusan/              # API Jurusan
│   │   ├── kelas/                # API Kelas
│   │   ├── nilai/                # API Nilai
│   │   ├── siswa/                # API Siswa
│   │   └── verify-password/      # API Verify Password
│   │
│   ├── components/               # React Components
│   │   ├── DashboardLayout.tsx   # Layout Dashboard
│   │   ├── EmptyState.tsx        # Empty State Component
│   │   ├── JadwalNotification.tsx # Notifikasi Jadwal
│   │   ├── Loading.tsx           # Loading Component
│   │   ├── LogoutAlert.tsx       # Alert Logout
│   │   ├── Sidebar.tsx           # Sidebar Navigation
│   │   └── Toast.tsx             # Toast Notification
│   │
│   ├── dashboard/                # Dashboard Pages
│   │   ├── admin/                # Dashboard Admin
│   │   ├── guru/                 # Dashboard Guru
│   │   │   ├── absen/            # Halaman Input Absensi
│   │   │   ├── jadwal/           # Halaman Kelola Jadwal
│   │   │   ├── nilai/            # Halaman Input Nilai
│   │   │   ├── rekapan-siswa/    # Halaman Rekapan Siswa
│   │   │   └── siswa/            # Halaman Kelola Siswa
│   │   └── siswa/                # Dashboard Siswa
│   │       ├── absen/            # Halaman Lihat Absensi
│   │       ├── jadwal/           # Halaman Lihat Jadwal
│   │       ├── nilai/            # Halaman Lihat Nilai
│   │       └── profil/           # Halaman Profil
│   │
│   ├── hooks/                    # Custom React Hooks
│   │   └── useToast.tsx          # Hook untuk Toast
│   │
│   ├── login/                    # Halaman Login
│   │   └── page.tsx
│   │
│   ├── globals.css               # Global CSS
│   ├── layout.tsx                # Root Layout
│   ├── page.tsx                  # Home Page
│   └── providers.tsx             # Context Providers
│
├── lib/                          # Library & Utilities
│   └── prisma.ts                 # Prisma Client Instance
│
├── prisma/                       # Database Schema
│   └── schema.prisma             # Prisma Schema (PENTING!)
│
├── public/                       # Static Files
│   └── (images, icons, dll)
│
├── scripts/                      # Utility Scripts
│   └── (optional scripts)
│
├── .env.example                  # Template Environment Variables
├── .gitignore                    # Git Ignore Rules
├── middleware.ts                 # Next.js Middleware (Auth)
├── next-auth.d.ts                # NextAuth TypeScript Types
├── next.config.ts                # Next.js Configuration
├── package.json                  # NPM Dependencies
├── package-lock.json             # NPM Lock File
├── postcss.config.mjs            # PostCSS Configuration
├── prisma.config.ts              # Prisma Configuration
├── README.md                     # Dokumentasi Project
├── tsconfig.json                 # TypeScript Configuration
│
├── clean-for-server.bat          # Script Bersihkan Project (Windows)
├── clean-for-server.sh           # Script Bersihkan Project (Linux/Mac)
├── PREPARE_FOR_SERVER.md         # Panduan Persiapan Upload
└── STRUKTUR_PROJECT.md           # File ini
```

---

## FOLDER YANG TIDAK DIUPLOAD KE SERVER

Folder ini akan di-generate ulang di server:

```
❌ node_modules/          # Dependencies (install ulang di server)
❌ .next/                 # Build output (build ulang di server)
❌ .git/                  # Git repository (optional)
```

File yang tidak diupload:

```
❌ .env                   # Environment variables (buat baru di server)
❌ .env.local             # Local environment (buat baru di server)
❌ *.tsbuildinfo          # TypeScript cache
```

---

## FILE PENTING YANG HARUS ADA

### 1. KONFIGURASI
- `package.json` - Daftar dependencies
- `package-lock.json` - Lock file dependencies
- `tsconfig.json` - Konfigurasi TypeScript
- `next.config.ts` - Konfigurasi Next.js
- `prisma/schema.prisma` - Schema database (SANGAT PENTING!)

### 2. ENVIRONMENT
- `.env.example` - Template environment variables
- `.env` - Environment variables (buat di server, jangan upload!)

### 3. SOURCE CODE
- `app/` - Semua source code aplikasi
- `lib/` - Library dan utilities
- `public/` - Static files

---

## TEKNOLOGI YANG DIGUNAKAN

### Frontend
- **Next.js 15** - React Framework (App Router)
- **React 19** - UI Library
- **TypeScript** - Type Safety
- **Tailwind CSS** - Styling

### Backend
- **Next.js API Routes** - Backend API
- **NextAuth.js** - Authentication
- **Prisma** - ORM Database
- **MySQL** - Database

### Deployment
- **PM2** - Process Manager
- **Nginx** - Reverse Proxy
- **Debian 12** - Operating System

---

## ROLE & PERMISSION

### 1. ADMIN
- Kelola semua user (guru & siswa)
- Kelola jurusan
- Kelola kelas
- Lihat semua data

### 2. GURU
- Input absensi siswa
- Input nilai siswa
- Kelola jadwal mengajar
- Kelola data siswa
- Lihat rekapan siswa

### 3. SISWA
- Lihat absensi sendiri
- Lihat nilai sendiri
- Lihat jadwal pelajaran
- Lihat profil sendiri

---

## DATABASE SCHEMA

### Tabel Utama:
1. **User** - Data user (admin, guru, siswa)
2. **Siswa** - Data siswa (extends User)
3. **Jurusan** - Data jurusan (RPL, TKJ, TJKT, dll)
4. **Kelas** - Data kelas (X RPL 1, XI TKJ 2, dll)
5. **Jadwal** - Jadwal pelajaran
6. **Absen** - Data absensi siswa
7. **Nilai** - Data nilai siswa

### Relasi:
- User 1:1 Siswa
- Siswa N:1 Jurusan
- Siswa N:M Jadwal
- Siswa 1:N Absen
- Siswa 1:N Nilai
- Guru 1:N Jadwal

---

## API ENDPOINTS

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Get Session

### Absensi
- `GET /api/absen` - Get absensi
- `POST /api/absen` - Input absensi
- `GET /api/absen/siswa/[id]` - Get absensi siswa
- `GET /api/absen/recent` - Get absensi terbaru

### Nilai
- `GET /api/nilai` - Get nilai
- `POST /api/nilai` - Input nilai
- `PUT /api/nilai` - Update nilai
- `DELETE /api/nilai` - Hapus nilai
- `GET /api/nilai/siswa/[id]` - Get nilai siswa
- `GET /api/nilai/recent` - Get nilai terbaru

### Jadwal
- `GET /api/jadwal` - Get jadwal
- `POST /api/jadwal` - Tambah jadwal
- `PUT /api/jadwal` - Update jadwal
- `DELETE /api/jadwal` - Hapus jadwal

### Siswa
- `GET /api/siswa` - Get semua siswa
- `POST /api/siswa` - Tambah siswa
- `PUT /api/siswa/[id]` - Update siswa
- `DELETE /api/siswa/[id]` - Hapus siswa

### Admin
- `GET /api/admin/users` - Get semua user
- `POST /api/admin/users` - Tambah user
- `GET /api/admin/jurusan` - Get jurusan
- `POST /api/admin/jurusan` - Tambah jurusan
- `GET /api/admin/kelas` - Get kelas
- `POST /api/admin/kelas` - Tambah kelas

### Dashboard
- `GET /api/dashboard/stats` - Get statistik dashboard

---

## FITUR UTAMA

### 1. MANAJEMEN ABSENSI
- Input absensi per kelas
- Filter by hari, kelas, jurusan
- Status: Hadir, Sakit, Izin, Alpa
- Rekapan absensi siswa

### 2. MANAJEMEN NILAI
- Input nilai per siswa
- Tipe nilai: UTS, UAS, Harian, Tugas, Praktik, Ujian
- Edit dan hapus nilai
- Statistik nilai (rata-rata, tertinggi, terendah)

### 3. MANAJEMEN JADWAL
- Input jadwal per hari
- Filter by hari, kelas, jurusan, nomor kelas
- Notifikasi jadwal real-time
- Status: Sedang berlangsung, Segera dimulai, Belum dimulai

### 4. MANAJEMEN SISWA
- CRUD siswa
- Filter by kelas, jurusan
- Password custom atau default (NISN)
- Rekapan lengkap per siswa

### 5. DASHBOARD
- Dashboard admin: Statistik semua data
- Dashboard guru: Jadwal, absensi, nilai
- Dashboard siswa: Jadwal, absensi, nilai sendiri

---

## CARA DEVELOPMENT

### 1. INSTALL DEPENDENCIES
```bash
npm install
```

### 2. SETUP DATABASE
```bash
# Buat file .env
cp .env.example .env

# Edit .env sesuai konfigurasi database

# Generate Prisma Client
npx prisma generate

# Push schema ke database
npx prisma db push
```

### 3. RUN DEVELOPMENT
```bash
npm run dev
```

### 4. BUILD PRODUCTION
```bash
npm run build
npm start
```

---

## CARA DEPLOYMENT

Lihat file: `PREPARE_FOR_SERVER.md`

---

## TROUBLESHOOTING

### Error: "Cannot connect to database"
- Cek DATABASE_URL di .env
- Cek MySQL service jalan
- Cek user dan password database

### Error: "Module not found"
- Hapus node_modules dan package-lock.json
- Install ulang: `npm install`

### Error: "Port already in use"
- Cek proses yang pakai port: `lsof -i :3000`
- Kill proses atau ganti port

---

## KONTAK & SUPPORT

Untuk pertanyaan atau issue, hubungi developer atau buat issue di repository.

---

**Version:** 2.0  
**Last Updated:** 2024  
**Developer:** Tim Absen-Nilai
