# Update: Pemisahan Input Jurusan dan Nomor Kelas

## Overview
Memisahkan input jurusan dan nomor kelas menjadi field terpisah, sehingga tidak lagi digabung seperti "TJKT 2" tetapi menjadi "TJKT" dan "2" secara terpisah.

## Perubahan yang Dilakukan

### 1. Halaman Admin (`app/dashboard/admin/page.tsx`)

#### Penambahan Tab Jurusan
- **Tab Baru**: Menambahkan tab "Jurusan" terpisah dari tab "Kelas"
- **Struktur Tab**:
  - Kelas (untuk mengelola kelas)
  - Jurusan (untuk mengelola jurusan)
  - Guru (untuk mengelola guru)
  - Rekapan (untuk melihat statistik)

#### Form Tambah Jurusan
- **Field Kode Jurusan**: Input untuk kode singkat (contoh: RPL, TKJ, TJKT)
  - Maksimal 10 karakter
  - Otomatis uppercase
  - Font bold untuk memperjelas
- **Field Nama Lengkap**: Input untuk nama lengkap jurusan (contoh: Rekayasa Perangkat Lunak)
- **Preview**: Menampilkan preview kode dan nama jurusan sebelum disimpan

#### Form Tambah Kelas (Diperbarui)
- **Tingkat**: Dropdown (X, XI, XII) - tidak berubah
- **Jurusan**: **DIUBAH** dari input text menjadi **dropdown** yang menampilkan daftar jurusan
  - Format: "KODE - Nama Lengkap" (contoh: "RPL - Rekayasa Perangkat Lunak")
  - Value yang disimpan: KODE jurusan
  - Jika jurusan belum ada, user diarahkan ke tab Jurusan
- **Nomor Kelas**: **DIUBAH** dari input number menjadi **dropdown** (1-10)
  - Lebih user-friendly
  - Mencegah input nomor yang tidak valid

#### Daftar Jurusan
- Menampilkan semua jurusan yang tersedia
- Setiap jurusan menampilkan:
  - Kode jurusan (badge biru)
  - Nama lengkap jurusan
  - Jumlah kelas yang menggunakan jurusan tersebut
  - Tombol hapus (dengan validasi)
- Layout grid 2 kolom untuk tampilan yang rapi

#### State Management
```typescript
interface Jurusan { id: number; nama: string; kode: string; }

const [jurusanList, setJurusanList] = useState<Jurusan[]>([]);
const [newKelas, setNewKelas] = useState({ 
  tingkat: "", 
  jurusanKode: "",  // DIUBAH dari jurusanNama
  nomor: "" 
});
const [newJurusan, setNewJurusan] = useState({ nama: "", kode: "" });
```

#### API Integration
- **GET /api/jurusan**: Mengambil daftar semua jurusan
- **POST /api/admin/jurusan**: Menambah jurusan baru
- **DELETE /api/admin/jurusan**: Menghapus jurusan (dengan validasi)

### 2. Logika Tambah Kelas (Diperbarui)

```typescript
const handleAddKelas = async () => {
  // Validasi input
  if (!newKelas.tingkat.trim() || !newKelas.jurusanKode.trim() || !newKelas.nomor.trim()) {
    return showNotif("Semua field wajib diisi!", "error");
  }
  
  // Cari jurusan berdasarkan kode
  const selectedJurusan = jurusanList.find(j => j.kode === newKelas.jurusanKode);
  if (!selectedJurusan) {
    return showNotif("Jurusan tidak ditemukan!", "error");
  }
  
  // Kirim ke API dengan KODE jurusan (bukan nama)
  const res = await fetch("/api/admin/kelas", {
    method: "POST",
    body: JSON.stringify({ 
      tingkat: newKelas.tingkat,
      jurusanNama: selectedJurusan.kode, // Gunakan KODE
      nomor: Number(newKelas.nomor) 
    }),
  });
  
  // Handle response...
}
```

## Format Output

### Sebelum (Gabung):
- Input: "TJKT 2" (satu field)
- Output di database: "X TJKT 2"

### Sesudah (Terpisah):
- Input Tingkat: "X" (dropdown)
- Input Jurusan: "TJKT" (dropdown dari daftar jurusan)
- Input Nomor: "2" (dropdown 1-10)
- Output di database: "X TJKT 2" (sama, tapi proses input terpisah)

## Keuntungan Perubahan Ini

1. **Konsistensi Data**: Jurusan harus didefinisikan terlebih dahulu, mencegah typo atau inkonsistensi
2. **Validasi Lebih Baik**: Dropdown mencegah input yang tidak valid
3. **User Experience**: Lebih mudah memilih dari dropdown daripada mengetik manual
4. **Manajemen Terpusat**: Jurusan dikelola di satu tempat, mudah untuk update
5. **Relasi Data**: Mudah untuk tracking kelas mana yang menggunakan jurusan tertentu
6. **Pencegahan Error**: Tidak bisa salah ketik kode jurusan

## Workflow Penggunaan

### Untuk Admin:

1. **Tambah Jurusan Terlebih Dahulu**:
   - Buka tab "Jurusan"
   - Isi kode jurusan (contoh: TJKT)
   - Isi nama lengkap (contoh: Teknik Jaringan Komputer dan Telekomunikasi)
   - Klik "Simpan Jurusan"

2. **Tambah Kelas**:
   - Buka tab "Kelas"
   - Pilih tingkat (X, XI, atau XII)
   - Pilih jurusan dari dropdown (contoh: TJKT - Teknik Jaringan Komputer dan Telekomunikasi)
   - Pilih nomor kelas (1-10)
   - Preview akan menampilkan: "X TJKT 2"
   - Klik "Simpan Kelas"

3. **Hapus Jurusan**:
   - Hanya bisa dihapus jika tidak ada kelas yang menggunakannya
   - Sistem akan menampilkan error jika masih digunakan

## Validasi

### Validasi Tambah Jurusan:
- Kode jurusan wajib diisi
- Nama jurusan wajib diisi
- Kode jurusan harus unik (tidak boleh duplikat)
- Nama jurusan harus unik (tidak boleh duplikat)

### Validasi Tambah Kelas:
- Tingkat wajib dipilih
- Jurusan wajib dipilih
- Nomor kelas wajib dipilih
- Kombinasi tingkat + jurusan + nomor harus unik

### Validasi Hapus Jurusan:
- Tidak bisa dihapus jika masih ada kelas yang menggunakan jurusan tersebut
- Sistem akan menampilkan pesan error dengan nama kelas yang masih menggunakan

## Catatan Teknis

- **Database**: Tidak ada perubahan struktur database, hanya cara input yang berubah
- **API**: Menggunakan API yang sudah ada (`/api/admin/jurusan` dan `/api/admin/kelas`)
- **Backward Compatibility**: Data lama tetap kompatibel karena format output sama
- **State Management**: Menggunakan React hooks (useState, useEffect)

## Testing Checklist

- [ ] Tambah jurusan baru berhasil
- [ ] Dropdown jurusan menampilkan semua jurusan
- [ ] Tambah kelas dengan jurusan dari dropdown berhasil
- [ ] Preview nama kelas menampilkan format yang benar
- [ ] Hapus jurusan yang tidak digunakan berhasil
- [ ] Hapus jurusan yang masih digunakan ditolak dengan pesan error
- [ ] Validasi form bekerja dengan baik
- [ ] Notifikasi sukses/error muncul dengan benar
- [ ] Data tersimpan dengan format yang benar di database
