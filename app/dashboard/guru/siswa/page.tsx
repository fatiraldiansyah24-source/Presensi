"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Siswa {
  id: string;
  nisn: string;
  nama: string;
  jenisKelamin: "L" | "P";
  jenis_kelamin: "L" | "P";
  kelas: string;
  jurusan: string;
}

export default function KelolaSiswa() {
  const router = useRouter();

  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [filteredList, setFilteredList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState<Siswa | null>(null);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [filterKelas, setFilterKelas] = useState("");
  const [filterJurusan, setFilterJurusan] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    nisn: "",
    nama: "",
    jenisKelamin: "L" as "L" | "P",
    tingkat: "",
    jurusan: "",
    nomorKelas: "",
    password: "",
  });

  const fetchSiswa = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterKelas) params.append("kelas", filterKelas);
      if (filterJurusan) params.append("jurusan", filterJurusan);

      const res = await fetch(`/api/siswa?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSiswaList(Array.isArray(data) ? data : []);
      } else {
        generateDummyData();
      }
    } catch (error) {
      generateDummyData();
    } finally {
      setLoading(false);
    }
  };

  const generateDummyData = () => {
    const namaDepan = ["Ahmad", "Budi", "Citra", "Dedi", "Eka", "Fitri", "Gilang", "Hani", "Indra", "Jihan", "Kurnia", "Lina", "Maya", "Nanda", "Oki", "Putri"];
    const namaBelakang = ["Pratama", "Santoso", "Wijaya", "Saputra", "Lestari", "Hidayat", "Rahman", "Permata", "Kusuma", "Handayani"];
    const dummyData: Siswa[] = [];
    for (let i = 0; i < 20; i++) {
      const depan = namaDepan[Math.floor(Math.random() * namaDepan.length)];
      const belakang = namaBelakang[Math.floor(Math.random() * namaBelakang.length)];
      const jk: "L" | "P" = Math.random() > 0.5 ? "L" : "P";
      dummyData.push({
        id: `dummy-${i + 1}`,
        nisn: `00${12345678 + i}`,
        nama: `${depan} ${belakang}`,
        jenisKelamin: jk,
        jenis_kelamin: jk,
        kelas: ["X", "XI", "XII"][Math.floor(Math.random() * 3)],
        jurusan: ["RPL", "TKJ", "AKL", "OTKP", "TKR"][Math.floor(Math.random() * 5)],
      });
    }
    dummyData.sort((a, b) => a.nama.localeCompare(b.nama));
    setSiswaList(dummyData);
  };

  useEffect(() => {
    let filtered = siswaList;
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (s) =>
          s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.nisn.includes(searchQuery)
      );
    }
    setFilteredList(filtered);
  }, [siswaList, searchQuery]);

  const handleTambah = () => {
    setEditMode(false);
    setSelectedSiswa(null);
    setFormData({ nisn: "", nama: "", jenisKelamin: "L", tingkat: "", jurusan: "", nomorKelas: "", password: "" });
    setShowModal(true);
  };

  const handleEdit = (siswa: Siswa) => {
    setEditMode(true);
    setSelectedSiswa(siswa);
    const jk = siswa.jenis_kelamin || siswa.jenisKelamin;
    
    // Parse kelas format "X RPL 1" menjadi tingkat, jurusan, nomor
    const kelasParts = siswa.kelas.split(' ');
    const tingkat = kelasParts[0] || "";
    const nomorKelas = kelasParts[kelasParts.length - 1] || "";
    
    setFormData({
      nisn: siswa.nisn,
      nama: siswa.nama,
      jenisKelamin: jk === "P" ? "P" : "L",
      tingkat: tingkat,
      jurusan: siswa.jurusan,
      nomorKelas: nomorKelas,
      password: "",
    });
    setShowModal(true);
  };

  const validateForm = () => {
    if (!formData.nisn || formData.nisn.length !== 10 || isNaN(Number(formData.nisn))) {
      alert("NISN harus berupa angka 10 digit!");
      return false;
    }
    if (!formData.nama.trim()) {
      alert("Nama tidak boleh kosong!");
      return false;
    }
    if (!formData.tingkat || !formData.jurusan || !formData.nomorKelas) {
      alert("Tingkat, Jurusan, dan Nomor Kelas harus dipilih!");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      // Gabungkan tingkat, jurusan, nomor menjadi format "X RPL 1"
      const kelasLengkap = `${formData.tingkat} ${formData.jurusan} ${formData.nomorKelas}`;
      
      const payload = {
        nisn: formData.nisn,
        nama: formData.nama,
        jenis_kelamin: formData.jenisKelamin,
        kelas: kelasLengkap,
        jurusan: formData.jurusan,
        password: formData.password || formData.nisn,
      };

      let res;
      if (editMode && selectedSiswa) {
        res = await fetch(`/api/siswa/${selectedSiswa.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/siswa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        setSuccessMessage(editMode ? "Data siswa berhasil diupdate!" : "Siswa berhasil ditambahkan!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        setShowModal(false);
        fetchSiswa();
      } else {
        const error = await res.json();
        alert(`Error: ${error.error || "Gagal menyimpan data!"}`);
      }
    } catch (error: any) {
      alert("Gagal menyimpan data: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (siswa: Siswa) => {
    if (!confirm(`Hapus siswa "${siswa.nama}"?\n\nData tidak dapat dikembalikan!`)) return;
    try {
      const res = await fetch(`/api/siswa/${siswa.id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccessMessage("Siswa berhasil dihapus!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
        fetchSiswa();
      } else {
        const error = await res.json();
        alert(`Error: ${error.error || "Gagal menghapus siswa!"}`);
      }
    } catch (error: any) {
      alert("Gagal menghapus siswa: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3"
          style={{ animation: "slideInRight 0.3s ease forwards" }}>
          <span className="text-2xl">✅</span>
          <div>
            <p className="font-bold">Berhasil!</p>
            <p className="text-sm">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push("/dashboard/guru")} className="text-white hover:text-blue-200 transition-colors flex items-center gap-2">
              <span className="text-xl">←</span>
              <span className="font-medium">Kembali</span>
            </button>
            <div className="h-8 w-px bg-blue-400"></div>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <span>👥</span> Kelola Data Siswa
              </h1>
              <p className="text-sm text-blue-200 mt-1">Tambah, edit, dan hapus data siswa</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
              <select value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium">
                <option value="">Semua Kelas</option>
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
              <select value={filterJurusan} onChange={(e) => setFilterJurusan(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium">
                <option value="">Semua Jurusan</option>
                <optgroup label="Teknologi Informasi">
                  <option value="RPL">RPL</option>
                  <option value="TKJ">TKJ</option>
                  <option value="MM">MM</option>
                  <option value="SIJA">SIJA</option>
                </optgroup>
                <optgroup label="Bisnis & Manajemen">
                  <option value="AKL">AKL</option>
                  <option value="OTKP">OTKP</option>
                  <option value="BDP">BDP</option>
                  <option value="MP">MP</option>
                </optgroup>
                <optgroup label="Teknik Mesin & Otomotif">
                  <option value="TKR">TKR</option>
                  <option value="TSM">TSM</option>
                  <option value="TP">TP</option>
                  <option value="TKRO">TKRO</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cari Siswa</label>
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nama atau NISN..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium" />
            </div>
            <div className="flex items-end">
              <button onClick={fetchSiswa} disabled={loading}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors shadow-md">
                {loading ? "Loading..." : "Tampilkan"}
              </button>
            </div>
            <div className="flex items-end">
              <button onClick={handleTambah}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition-colors shadow-md flex items-center justify-center gap-2">
                <span>➕</span> Tambah Siswa
              </button>
            </div>
          </div>

          {siswaList.length > 0 && (
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium">📊 Total: {siswaList.length} siswa</div>
              {searchQuery && (
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium">🔎 Hasil: {filteredList.length} siswa</div>
              )}
            </div>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="animate-spin text-6xl mb-4">⏳</div>
            <p className="text-gray-600 font-medium">Memuat data siswa...</p>
          </div>
        ) : filteredList.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2"><span>👥</span> Daftar Siswa</h3>
            </div>
            <div className="p-6 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">No</th>
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">NISN</th>
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Nama Lengkap</th>
                    <th className="px-4 py-3 text-center text-sm font-bold text-gray-700">Jenis Kelamin</th>
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Kelas</th>
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Jurusan</th>
                    <th className="px-4 py-3 text-center text-sm font-bold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredList.map((siswa, index) => (
                    <tr key={siswa.id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-600 font-medium">{index + 1}</td>
                      <td className="px-4 py-4 text-sm text-gray-800 font-mono">{siswa.nisn}</td>
                      <td className="px-4 py-4 text-sm font-semibold text-gray-900">{siswa.nama}</td>
                      <td className="px-4 py-4 text-center">
                        {(siswa.jenis_kelamin || siswa.jenisKelamin) === "L" ? (
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">🔵 Laki-laki</span>
                        ) : (
                          <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">🟣 Perempuan</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-800 font-medium">{siswa.kelas}</td>
                      <td className="px-4 py-4 text-sm">
                        <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full font-medium">{siswa.jurusan}</span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleEdit(siswa)}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded-lg font-medium transition-colors shadow-sm">
                            🖊️ Edit
                          </button>
                          <button onClick={() => handleDelete(siswa)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-medium transition-colors shadow-sm">
                            🗑️ Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Tidak Ada Data Siswa</h3>
            <p className="text-gray-600">
              {searchQuery ? `Tidak ditemukan siswa dengan kata kunci "${searchQuery}"` : "Klik tombol 'Tampilkan' untuk memuat data siswa"}
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ animation: "backdropIn 0.2s ease forwards" }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(135deg, rgba(30,58,138,0.55) 0%, rgba(79,70,229,0.45) 100%)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onClick={() => !saving && setShowModal(false)}
          />

          <div
            className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            style={{ animation: "modalIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards" }}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                {editMode ? "🖊️ Edit Data Siswa" : "➕ Tambah Siswa Baru"}
              </h2>
              <button
                onClick={() => !saving && setShowModal(false)}
                className="text-white/70 hover:text-white text-2xl font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* NISN */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">NISN <span className="text-red-500">*</span></label>
                <input type="text" maxLength={10} value={formData.nisn}
                  onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                  placeholder="10 digit angka"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-mono" />
              </div>

              {/* Nama */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap <span className="text-red-500">*</span></label>
                <input type="text" value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Budi Santoso"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium" />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                <input type="text" value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Kosongkan untuk pakai NISN sebagai password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium" />
                <p className="text-xs text-gray-500 mt-1">💡 Jika dikosongkan, password otomatis = NISN</p>
              </div>

              {/* Jenis Kelamin */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, jenisKelamin: "L" })}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                      formData.jenisKelamin === "L"
                        ? "border-blue-500 bg-blue-50 text-blue-700 shadow-md scale-105"
                        : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    🔵 Laki-laki
                    {formData.jenisKelamin === "L" && <span className="ml-1 text-blue-500">✓</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, jenisKelamin: "P" })}
                    className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 ${
                      formData.jenisKelamin === "P"
                        ? "border-purple-500 bg-purple-50 text-purple-700 shadow-md scale-105"
                        : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    🟣 Perempuan
                    {formData.jenisKelamin === "P" && <span className="ml-1 text-purple-500">✓</span>}
                  </button>
                </div>
              </div>

              {/* Tingkat Kelas */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Tingkat <span className="text-red-500">*</span></label>
                <select value={formData.tingkat} onChange={(e) => setFormData({ ...formData, tingkat: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium">
                  <option value="">Pilih Tingkat</option>
                  <option value="X">Kelas X</option>
                  <option value="XI">Kelas XI</option>
                  <option value="XII">Kelas XII</option>
                </select>
              </div>

              {/* Jurusan */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Jurusan <span className="text-red-500">*</span></label>
                <select value={formData.jurusan} onChange={(e) => setFormData({ ...formData, jurusan: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium">
                  <option value="">Pilih Jurusan</option>
                  <optgroup label="Teknologi Informasi">
                    <option value="RPL">RPL - Rekayasa Perangkat Lunak</option>
                    <option value="TKJ">TKJ - Teknik Komputer Jaringan</option>
                    <option value="MM">MM - Multimedia</option>
                    <option value="SIJA">SIJA - Sistem Informasi Jaringan Aplikasi</option>
                  </optgroup>
                  <optgroup label="Bisnis & Manajemen">
                    <option value="AKL">AKL - Akuntansi Keuangan Lembaga</option>
                    <option value="OTKP">OTKP - Otomatisasi Tata Kelola Perkantoran</option>
                    <option value="BDP">BDP - Bisnis Daring Pemasaran</option>
                    <option value="MP">MP - Manajemen Perkantoran</option>
                  </optgroup>
                  <optgroup label="Teknik Mesin & Otomotif">
                    <option value="TKR">TKR - Teknik Kendaraan Ringan</option>
                    <option value="TSM">TSM - Teknik Sepeda Motor</option>
                    <option value="TP">TP - Teknik Pemesinan</option>
                    <option value="TKRO">TKRO - Teknik Kendaraan Ringan Otomotif</option>
                  </optgroup>
                  <optgroup label="Teknik Lainnya">
                    <option value="TL">TL - Teknik Listrik</option>
                    <option value="TITL">TITL - Teknik Instalasi Tenaga Listrik</option>
                    <option value="TPM">TPM - Teknik Pengelasan & Manufaktur</option>
                    <option value="TAV">TAV - Teknik Audio Video</option>
                  </optgroup>
                  <optgroup label="Pariwisata & Tata Boga">
                    <option value="UPW">UPW - Usaha Perjalanan Wisata</option>
                    <option value="HTL">HTL - Hotel</option>
                    <option value="TB">TB - Tata Boga</option>
                    <option value="KC">KC - Kecantikan</option>
                  </optgroup>
                </select>
              </div>

              {/* Nomor Kelas */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nomor Kelas <span className="text-red-500">*</span></label>
                <select value={formData.nomorKelas} onChange={(e) => setFormData({ ...formData, nomorKelas: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium">
                  <option value="">Pilih Nomor</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                </select>
              </div>

              {/* Preview Kelas */}
              {formData.tingkat && formData.jurusan && formData.nomorKelas && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg text-center border-2 border-blue-200">
                  <span className="text-xs text-gray-600 block mb-1">Preview Kelas:</span>
                  <p className="font-bold text-blue-700 text-2xl">{formData.tingkat} {formData.jurusan} {formData.nomorKelas}</p>
                </div>
              )}

              {/* Password */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                <input type="text" value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Kosongkan untuk pakai NISN sebagai password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium" />
                <p className="text-xs text-gray-500 mt-1">💡 Jika dikosongkan, password otomatis = NISN</p>
              </div>

              {/* Info */}
              <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-lg">
                <p className="text-sm text-gray-800">
                  💡 <strong>Info:</strong> Password default siswa adalah NISN yang diinput.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button onClick={handleSubmit} disabled={saving}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed font-bold text-lg shadow-lg transition-all active:scale-95">
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span> Menyimpan...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <span>💾</span> {editMode ? "Update" : "Simpan"}
                    </span>
                  )}
                </button>
                <button onClick={() => setShowModal(false)} disabled={saving}
                  className="px-6 py-3 bg-gray-100 text-gray-700 border-2 border-gray-200 rounded-xl hover:bg-gray-200 disabled:cursor-not-allowed font-bold text-lg transition-all active:scale-95">
                  Batal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes backdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.9) translateY(16px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(60px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}