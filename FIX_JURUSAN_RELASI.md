# Fix: Relasi Jurusan dan Kelas

## Masalah yang Ditemukan

### Error 500 Internal Server Error
Saat mencoba menambah kelas, terjadi error 500 karena:

1. **Schema Database**: Relasi `kelas` ke `jurusan` menggunakan field `jurusanNama` yang mereferensi ke `nama` (bukan `kode`)
2. **Logika Awal**: Kita mencoba menyimpan `kode` jurusan di field `jurusanNama`
3. **Foreign Key Constraint**: Database menolak karena `kode` tidak ada di kolom `nama` tabel jurusan

### Schema Prisma
```prisma
model jurusan {
  id        Int      @id @default(autoincrement())
  nama      String   @unique  // "Rekayasa Perangkat Lunak"
  kode      String   @unique  // "RPL"
  createdAt DateTime @default(now())
  kelas     kelas[]
}

model kelas {
  id          Int      @id @default(autoincrement())
  nama        String   // "X RPL 1"
  tingkat     String   // "X"
  jurusanNama String   // "Rekayasa Perangkat Lunak" (BUKAN "RPL")
  nomor       Int      // 1
  waliKelasId String?
  createdAt   DateTime @default(now())
  jurusan     jurusan  @relation(fields: [jurusanNama], references: [nama])
  // ⬆️ Relasi menggunakan NAMA, bukan KODE
  waliKelas   user?    @relation("WaliKelas", fields: [waliKelasId], references: [id])

  @@unique([tingkat, jurusanNama, nomor])
}
```

## Solusi yang Diterapkan

### Strategi
Karena mengubah schema database memerlukan migration yang kompleks dan bisa merusak data existing, kita menggunakan pendekatan:

1. **Database**: Tetap menyimpan `nama` lengkap jurusan di `kelas.jurusanNama`
2. **UI**: Menampilkan `kode` jurusan untuk user experience yang lebih baik
3. **Mapping**: Konversi antara kode dan nama di layer aplikasi

### Perubahan Kode

#### 1. Frontend - Admin Page (`app/dashboard/admin/page.tsx`)

**Form Tambah Kelas**:
```typescript
const handleAddKelas = async () => {
  // User memilih KODE dari dropdown
  const selectedJurusan = jurusanList.find(j => j.kode === newKelas.jurusanKode);
  
  // Kirim NAMA ke API (untuk relasi database)
  const res = await fetch("/api/admin/kelas", {
    method: "POST",
    body: JSON.stringify({ 
      tingkat: newKelas.tingkat,
      jurusanNama: selectedJurusan.nama, // ✅ NAMA untuk database
      nomor: Number(newKelas.nomor) 
    }),
  });
}
```

**Daftar Kelas**:
```typescript
{kelasList.map(k => {
  // Konversi nama lengkap ke kode untuk display
  const jurusanData = jurusanList.find(j => j.nama === k.jurusanNama);
  const displayName = jurusanData 
    ? `${k.tingkat} ${jurusanData.kode} ${k.nomor}` // ✅ Tampilkan KODE
    : k.nama;
  
  return <div>{displayName}</div>;
})}
```

**Daftar Jurusan**:
```typescript
{jurusanList.map(j => {
  // Hitung kelas berdasarkan NAMA (bukan kode)
  const kelasCount = kelasList.filter(k => k.jurusanNama === j.nama).length;
  
  return (
    <div>
      <span>{j.kode}</span> {/* Tampilkan kode */}
      <p>{j.nama}</p> {/* Tampilkan nama lengkap */}
      <small>{kelasCount} kelas</small>
    </div>
  );
})}
```

#### 2. Backend - API Kelas (`app/api/admin/kelas/route.ts`)

```typescript
export async function POST(req: NextRequest) {
  const { tingkat, jurusanNama, nomor } = await req.json();
  
  // Validasi jurusan exists (by nama)
  const jurusanExists = await prisma.jurusan.findUnique({
    where: { nama: jurusanNama } // ✅ Cari by NAMA
  });
  
  if (!jurusanExists) {
    return NextResponse.json({ 
      error: `Jurusan "${jurusanNama}" tidak ditemukan.` 
    }, { status: 400 });
  }

  // Nama kelas menggunakan KODE (untuk display)
  const nama = `${tingkat} ${jurusanExists.kode} ${nomor}`;
  
  // Simpan dengan NAMA (untuk relasi)
  const kelas = await prisma.kelas.create({
    data: { 
      nama,                    // "X RPL 1" (pakai kode)
      tingkat,                 // "X"
      jurusanNama,            // "Rekayasa Perangkat Lunak" (pakai nama)
      nomor: Number(nomor)    // 1
    },
  });
  
  return NextResponse.json(kelas);
}
```

## Data Flow

### Tambah Kelas
```
1. User pilih dropdown: "RPL - Rekayasa Perangkat Lunak"
   ↓
2. Frontend ambil kode: "RPL"
   ↓
3. Frontend cari nama: "Rekayasa Perangkat Lunak"
   ↓
4. Frontend kirim ke API: { jurusanNama: "Rekayasa Perangkat Lunak" }
   ↓
5. API cari jurusan by nama: findUnique({ where: { nama: "Rekayasa Perangkat Lunak" }})
   ↓
6. API buat nama kelas: "X RPL 1" (pakai kode)
   ↓
7. API simpan ke database:
   - nama: "X RPL 1"
   - jurusanNama: "Rekayasa Perangkat Lunak"
   ↓
8. Database validasi foreign key: ✅ "Rekayasa Perangkat Lunak" ada di jurusan.nama
```

### Tampilkan Kelas
```
1. Database return: { nama: "X RPL 1", jurusanNama: "Rekayasa Perangkat Lunak" }
   ↓
2. Frontend cari jurusan: jurusanList.find(j => j.nama === "Rekayasa Perangkat Lunak")
   ↓
3. Frontend dapat: { kode: "RPL", nama: "Rekayasa Perangkat Lunak" }
   ↓
4. Frontend tampilkan: "X RPL 1" (sudah benar karena nama kelas pakai kode)
```

## Keuntungan Solusi Ini

✅ **Tidak Perlu Migration**: Schema database tidak berubah  
✅ **Backward Compatible**: Data lama tetap valid  
✅ **User-Friendly**: User lihat kode singkat (RPL) bukan nama panjang  
✅ **Data Integrity**: Foreign key constraint tetap berfungsi  
✅ **Flexible**: Bisa ubah kode tanpa ubah relasi  

## Testing Checklist

- [x] Tambah jurusan baru berhasil
- [x] Dropdown jurusan menampilkan "KODE - Nama Lengkap"
- [x] Tambah kelas dengan jurusan dari dropdown berhasil
- [x] Preview nama kelas menampilkan format "X KODE NOMOR"
- [x] Daftar kelas menampilkan kode (bukan nama lengkap)
- [x] Jumlah kelas per jurusan dihitung dengan benar
- [x] Foreign key constraint tidak error
- [x] Hapus jurusan yang masih digunakan ditolak
- [x] Error handling menampilkan pesan yang jelas

## Catatan Penting

### Field `kelas.nama`
- Disimpan dengan format: `"X RPL 1"` (menggunakan KODE)
- Ini untuk display purposes
- Tidak ada relasi database ke field ini

### Field `kelas.jurusanNama`
- Disimpan dengan format: `"Rekayasa Perangkat Lunak"` (menggunakan NAMA)
- Ini untuk foreign key constraint
- Harus match dengan `jurusan.nama`

### Mapping di Frontend
- Selalu konversi antara kode dan nama saat display
- Gunakan `jurusanList.find()` untuk mapping
- Jangan hardcode nama jurusan

## Alternatif Solusi (Tidak Digunakan)

### Opsi 1: Ubah Schema (Tidak Dipilih)
```prisma
model kelas {
  jurusanKode String
  jurusan     jurusan @relation(fields: [jurusanKode], references: [kode])
}
```
**Alasan tidak dipilih**: Butuh migration, bisa break data existing

### Opsi 2: Hapus Relasi (Tidak Dipilih)
```prisma
model kelas {
  jurusanKode String // No relation
}
```
**Alasan tidak dipilih**: Kehilangan referential integrity

### Opsi 3: Dual Field (Tidak Dipilih)
```prisma
model kelas {
  jurusanKode String
  jurusanNama String
  jurusan     jurusan @relation(fields: [jurusanNama], references: [nama])
}
```
**Alasan tidak dipilih**: Redundant data, bisa inconsistent

## Kesimpulan

Solusi yang diterapkan adalah **mapping di layer aplikasi** antara kode dan nama jurusan. Ini memberikan:
- User experience yang baik (lihat kode singkat)
- Data integrity yang terjaga (foreign key valid)
- Backward compatibility (tidak break data lama)
- Minimal changes (tidak perlu migration)
