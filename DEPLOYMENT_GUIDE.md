# 🚀 Deployment Guide - Absen Nilai System

## 📋 Requirements

### Software yang Harus Diinstall

1. **Node.js** (v18 atau lebih baru)
   - Download: https://nodejs.org/
   - Pilih versi LTS (Long Term Support)
   - Cek instalasi: `node --version` dan `npm --version`

2. **Database** (Pilih salah satu):
   - **MySQL** (Recommended untuk production)
     - Download: https://dev.mysql.com/downloads/mysql/
     - Atau pakai XAMPP/Laragon (sudah include MySQL)
   - **PostgreSQL** (Alternative)
     - Download: https://www.postgresql.org/download/
   - **SQLite** (Untuk development/testing saja)

3. **Git** (Optional, untuk version control)
   - Download: https://git-scm.com/

---

## 🔧 Setup Development (Local)

### 1. Install Dependencies

```bash
cd absen-nilai2
npm install
```

### 2. Setup Database

#### Jika Pakai MySQL (Laragon/XAMPP):
1. Start MySQL service
2. Buat database baru:
   ```sql
   CREATE DATABASE absen_nilai;
   ```

#### Jika Pakai PostgreSQL:
1. Start PostgreSQL service
2. Buat database baru:
   ```sql
   CREATE DATABASE absen_nilai;
   ```

### 3. Setup Environment Variables

Buat file `.env` di root folder:

```env
# Database URL
# Untuk MySQL:
DATABASE_URL="mysql://root:@localhost:3306/absen_nilai"

# Untuk PostgreSQL:
# DATABASE_URL="postgresql://user:password@localhost:5432/absen_nilai"

# NextAuth Secret (generate random string)
NEXTAUTH_SECRET="your-super-secret-key-here-change-this"
NEXTAUTH_URL="http://localhost:3000"

# Node Environment
NODE_ENV="development"
```

**Generate NEXTAUTH_SECRET:**
```bash
# Di terminal:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Setup Prisma & Database

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations (create tables)
npx prisma migrate dev

# (Optional) Seed database dengan data awal
npx prisma db seed
```

### 5. Run Development Server

```bash
npm run dev
```

Buka browser: http://localhost:3000

---

## 🌐 Deployment ke Production

### Option 1: Vercel (Recommended - Gratis & Mudah)

**Vercel** adalah platform hosting yang dibuat oleh pembuat Next.js. Gratis untuk personal projects!

#### Steps:

1. **Push code ke GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/username/absen-nilai.git
   git push -u origin main
   ```

2. **Deploy ke Vercel:**
   - Buka: https://vercel.com
   - Sign up dengan GitHub
   - Click "New Project"
   - Import repository kamu
   - Configure:
     - Framework Preset: Next.js
     - Root Directory: `absen-nilai2`
     - Build Command: `npm run build`
     - Output Directory: `.next`

3. **Setup Database (Pilih salah satu):**

   **A. Vercel Postgres (Recommended):**
   - Di Vercel dashboard → Storage → Create Database
   - Pilih Postgres
   - Copy connection string
   - Add ke Environment Variables

   **B. PlanetScale (MySQL - Gratis):**
   - Buka: https://planetscale.com
   - Create database
   - Copy connection string
   - Add ke Environment Variables

   **C. Supabase (PostgreSQL - Gratis):**
   - Buka: https://supabase.com
   - Create project
   - Copy connection string dari Settings → Database
   - Add ke Environment Variables

4. **Setup Environment Variables di Vercel:**
   - Di Vercel dashboard → Settings → Environment Variables
   - Add:
     ```
     DATABASE_URL=your-database-connection-string
     NEXTAUTH_SECRET=your-generated-secret
     NEXTAUTH_URL=https://your-app.vercel.app
     NODE_ENV=production
     ```

5. **Redeploy:**
   - Vercel akan auto-deploy setiap kali push ke GitHub
   - Atau manual: Dashboard → Deployments → Redeploy

---

### Option 2: Railway (Gratis dengan Database)

**Railway** menyediakan hosting + database dalam satu platform.

#### Steps:

1. **Push code ke GitHub** (sama seperti Vercel)

2. **Deploy ke Railway:**
   - Buka: https://railway.app
   - Sign up dengan GitHub
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Pilih repository kamu

3. **Add Database:**
   - Di Railway dashboard → New → Database
   - Pilih PostgreSQL atau MySQL
   - Railway akan auto-generate connection string

4. **Setup Environment Variables:**
   - Di Railway dashboard → Variables
   - Add:
     ```
     DATABASE_URL=${{Postgres.DATABASE_URL}}
     NEXTAUTH_SECRET=your-generated-secret
     NEXTAUTH_URL=https://your-app.railway.app
     NODE_ENV=production
     ```

5. **Run Migrations:**
   - Di Railway dashboard → Settings → Deploy
   - Add custom start command:
     ```bash
     npx prisma migrate deploy && npm start
     ```

---

### Option 3: VPS (DigitalOcean, AWS, dll)

Untuk kontrol penuh, deploy ke VPS.

#### Requirements:
- VPS dengan Ubuntu 20.04+
- Domain (optional)
- SSL Certificate (Let's Encrypt)

#### Steps:

1. **Setup VPS:**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs

   # Install PM2 (process manager)
   sudo npm install -g pm2

   # Install Nginx (reverse proxy)
   sudo apt install -y nginx
   ```

2. **Install Database:**
   ```bash
   # MySQL
   sudo apt install -y mysql-server
   sudo mysql_secure_installation

   # Atau PostgreSQL
   sudo apt install -y postgresql postgresql-contrib
   ```

3. **Clone & Setup Project:**
   ```bash
   cd /var/www
   git clone https://github.com/username/absen-nilai.git
   cd absen-nilai/absen-nilai2
   npm install
   ```

4. **Setup Environment:**
   ```bash
   nano .env
   # Isi dengan config production
   ```

5. **Build & Run:**
   ```bash
   # Build production
   npm run build

   # Run migrations
   npx prisma migrate deploy

   # Start with PM2
   pm2 start npm --name "absen-nilai" -- start
   pm2 save
   pm2 startup
   ```

6. **Setup Nginx:**
   ```bash
   sudo nano /etc/nginx/sites-available/absen-nilai
   ```

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   ```bash
   sudo ln -s /etc/nginx/sites-available/absen-nilai /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

7. **Setup SSL (Let's Encrypt):**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## 📊 Database Migration di Production

Setelah deploy, jika ada perubahan schema:

```bash
# Generate migration
npx prisma migrate dev --name migration_name

# Push ke production
git add .
git commit -m "Add migration"
git push

# Di production (VPS):
npx prisma migrate deploy

# Di Vercel/Railway:
# Auto-run saat deploy (jika sudah setup)
```

---

## 🔐 Security Checklist

- [ ] Change default passwords
- [ ] Use strong NEXTAUTH_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Setup firewall (UFW di Ubuntu)
- [ ] Regular database backups
- [ ] Update dependencies regularly
- [ ] Setup monitoring (Sentry, LogRocket)
- [ ] Rate limiting untuk API
- [ ] CORS configuration

---

## 📱 Mobile Access

Website ini responsive dan bisa diakses dari mobile browser. Untuk PWA (Progressive Web App):

1. Add `manifest.json`
2. Add service worker
3. Enable offline mode

---

## 🎯 Recommended Stack

### Untuk Sekolah/Organisasi Kecil:
- **Hosting:** Vercel (Gratis)
- **Database:** Vercel Postgres atau PlanetScale (Gratis)
- **Domain:** Namecheap, Cloudflare (Rp 100k/tahun)
- **Total Cost:** ~Rp 100k/tahun (domain saja)

### Untuk Production Serius:
- **Hosting:** VPS (DigitalOcean $6/bulan)
- **Database:** Managed Database ($15/bulan)
- **Domain:** Custom domain (Rp 100k/tahun)
- **SSL:** Let's Encrypt (Gratis)
- **Total Cost:** ~$21/bulan (~Rp 330k/bulan)

---

## 🐛 Troubleshooting

### Error: "Cannot connect to database"
- Cek DATABASE_URL di .env
- Pastikan database service running
- Cek firewall/port

### Error: "NEXTAUTH_SECRET is not set"
- Generate secret: `openssl rand -base64 32`
- Add ke .env

### Error: "Module not found"
- Run: `npm install`
- Clear cache: `rm -rf .next node_modules && npm install`

### Error: "Prisma Client not generated"
- Run: `npx prisma generate`

---

## 📚 Useful Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npx prisma studio        # Open database GUI
npx prisma migrate dev   # Create migration
npx prisma migrate deploy # Deploy migration
npx prisma db push       # Push schema without migration
npx prisma db seed       # Seed database

# Maintenance
npm run clean-cache      # Clean Next.js cache
npm audit fix            # Fix security issues
npm update               # Update dependencies
```

---

## 🎉 Quick Start (TL;DR)

```bash
# 1. Install dependencies
npm install

# 2. Setup .env
cp .env.example .env
# Edit .env dengan database config

# 3. Setup database
npx prisma generate
npx prisma migrate dev

# 4. Run
npm run dev

# 5. Deploy (Vercel)
# Push to GitHub → Import to Vercel → Done!
```

---

## 📞 Support

Jika ada masalah:
1. Cek error di browser console (F12)
2. Cek error di terminal
3. Cek logs di Vercel/Railway dashboard
4. Google error message
5. Ask ChatGPT/Claude

---

**Good luck with deployment! 🚀**
