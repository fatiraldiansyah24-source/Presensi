"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Settings, Users, GraduationCap, BarChart2, LogOut, School, UserPlus, Trash2, Calendar } from "lucide-react";
import LogoutAlert from "@/app/components/LogoutAlert";

interface Kelas { id: number; nama: string; tingkat: string; jurusanNama: string; nomor: number; waliKelas?: { id: string; nama: string } | null; }
interface Guru { id: string; nama: string; nisn: string; }
interface Jurusan { id: number; nama: string; kode: string; }

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"kelas" | "jurusan" | "guru" | "rekapan">("kelas");
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [jurusanList, setJurusanList] = useState<Jurusan[]>([]);
  const [newKelas, setNewKelas] = useState({ tingkat: "", jurusanKode: "", nomor: "" });
  const [addingKelas, setAddingKelas] = useState(false);

  
  const [newGuru, setNewGuru] = useState({ nama: "", nisn: "", password: "" });
  const [addingGuru, setAddingGuru] = useState(false);

  const [newJurusan, setNewJurusan] = useState({ nama: "", kode: "" });
  const [addingJurusan, setAddingJurusan] = useState(false);
  
  const [notif, setNotif] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const showNotif = (msg: string, type: "success" | "error") => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3000);
  };

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchKelas();
    fetchGuru();
    fetchJurusan();
  }, []);

  const fetchKelas = async () => {
    const res = await fetch("/api/admin/kelas");
    if (res.ok) setKelasList(await res.json());
  };

  const fetchGuru = async () => {
    const res = await fetch("/api/siswa?role=GURU");
    if (res.ok) setGuruList(await res.json());
  };

  const fetchJurusan = async () => {
    const res = await fetch("/api/jurusan");
    if (res.ok) setJurusanList(await res.json());
  };

  
  const handleAddKelas = async () => {
    if (!newKelas.tingkat.trim() || !newKelas.jurusanKode.trim() || !newKelas.nomor.trim()) {
      return showNotif("Semua field wajib diisi!", "error");
    }
    setAddingKelas(true);
    
    // Cari jurusan berdasarkan kode
    const selectedJurusan = jurusanList.find(j => j.kode === newKelas.jurusanKode);
    if (!selectedJurusan) {
      setAddingKelas(false);
      return showNotif("Jurusan tidak ditemukan!", "error");
    }
    
    try {
      const res = await fetch("/api/admin/kelas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          tingkat: newKelas.tingkat,
          jurusanNama: selectedJurusan.nama, // Gunakan NAMA untuk relasi database
          nomor: Number(newKelas.nomor) 
        }),
      });
      
      if (res.ok) {
        showNotif("Kelas berhasil ditambahkan!", "success");
        setNewKelas({ tingkat: "", jurusanKode: "", nomor: "" });
        fetchKelas();
      } else {
        let errorMsg = "Gagal menambah kelas";
        try {
          const err = await res.json();
          errorMsg = err.error || errorMsg;
        } catch {
          errorMsg = `Error ${res.status}: ${res.statusText}`;
        }
        showNotif(errorMsg, "error");
      }
    } catch (error) {
      showNotif("Terjadi kesalahan saat menambah kelas", "error");
      console.error("Error adding kelas:", error);
    }
    setAddingKelas(false);
  };

  const handleDeleteKelas = async (id: number) => {
    if (!confirm("Hapus kelas ini?")) return;
    const res = await fetch("/api/admin/kelas", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) { showNotif("Kelas dihapus!", "success"); fetchKelas(); }
  };

  const handleAssignWali = async (kelasId: number, waliKelasId: string) => {
    const res = await fetch("/api/admin/kelas", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: kelasId, waliKelasId: waliKelasId || null }),
    });
    if (res.ok) { showNotif("Wali kelas diperbarui!", "success"); fetchKelas(); }
  };

  
  const handleAddGuru = async () => {
    if (!newGuru.nama.trim() || !newGuru.nisn.trim()) {
      return showNotif("Nama dan NISN/NIP wajib diisi!", "error");
    }
    if (newGuru.nisn.length !== 10 || isNaN(Number(newGuru.nisn))) {
      return showNotif("NISN/NIP harus 10 digit angka!", "error");
    }
    setAddingGuru(true);
    
    try {
      const res = await fetch("/api/siswa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: newGuru.nama,
          nisn: newGuru.nisn,
          password: newGuru.password || newGuru.nisn,
          role: "GURU",
          jenis_kelamin: "L",
          kelas: "",
          jurusan: "",
        }),
      });
      
      if (res.ok) {
        showNotif("Guru berhasil ditambahkan!", "success");
        setNewGuru({ nama: "", nisn: "", password: "" });
        fetchGuru();
      } else {
        let errorMsg = "Gagal menambah guru";
        try {
          const err = await res.json();
          errorMsg = err.error || errorMsg;
        } catch {
          errorMsg = `Error ${res.status}: ${res.statusText}`;
        }
        showNotif(errorMsg, "error");
      }
    } catch (error) {
      showNotif("Terjadi kesalahan saat menambah guru", "error");
      console.error("Error adding guru:", error);
    }
    setAddingGuru(false);
  };

  const handleDeleteGuru = async (id: string) => {
    if (!confirm("Hapus guru ini?")) return;
    const res = await fetch(`/api/siswa/${id}`, { method: "DELETE" });
    if (res.ok) { showNotif("Guru dihapus!", "success"); fetchGuru(); }
    else showNotif("Gagal menghapus guru!", "error");
  };

  const handleAddJurusan = async () => {
    if (!newJurusan.nama.trim() || !newJurusan.kode.trim()) {
      return showNotif("Nama dan Kode jurusan wajib diisi!", "error");
    }
    setAddingJurusan(true);
    
    try {
      const res = await fetch("/api/admin/jurusan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJurusan),
      });
      
      if (res.ok) {
        showNotif("Jurusan berhasil ditambahkan!", "success");
        setNewJurusan({ nama: "", kode: "" });
        fetchJurusan();
      } else {
        let errorMsg = "Gagal menambah jurusan";
        try {
          const err = await res.json();
          errorMsg = err.error || errorMsg;
        } catch {
          errorMsg = `Error ${res.status}: ${res.statusText}`;
        }
        showNotif(errorMsg, "error");
      }
    } catch (error) {
      showNotif("Terjadi kesalahan saat menambah jurusan", "error");
      console.error("Error adding jurusan:", error);
    }
    setAddingJurusan(false);
  };

  const handleDeleteJurusan = async (id: number) => {
    if (!confirm("Hapus jurusan ini?")) return;
    
    try {
      const res = await fetch("/api/admin/jurusan", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      
      if (res.ok) { 
        showNotif("Jurusan dihapus!", "success"); 
        fetchJurusan(); 
      } else {
        let errorMsg = "Gagal menghapus jurusan!";
        try {
          const err = await res.json();
          errorMsg = err.error || errorMsg;
        } catch {
          errorMsg = `Error ${res.status}: ${res.statusText}`;
        }
        showNotif(errorMsg, "error");
      }
    } catch (error) {
      showNotif("Terjadi kesalahan saat menghapus jurusan", "error");
      console.error("Error deleting jurusan:", error);
    }
  };

  const inputClass = "w-full mt-1 px-4 py-2 border-2 border-gray-300 rounded-lg text-gray-900 bg-white focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition-colors";

  const getGreeting = () => {
    if (!currentTime) return "Selamat Datang";
    const hour = currentTime.getHours();
    if (hour < 11) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const displayTime = currentTime
    ? currentTime.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "--:--:--";

  const displayDate = currentTime
    ? currentTime.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "Loading...";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Notif */}
      {notif && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-lg text-white font-semibold transition-all ${notif.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
          {notif.type === "success" ? "✅" : "❌"} {notif.msg}
        </div>
      )}

      {/* Logout Alert */}
      <LogoutAlert
        isOpen={showLogoutAlert}
        onConfirm={() => signOut({ callbackUrl: "/login" })}
        onCancel={() => setShowLogoutAlert(false)}
        userName="Admin"
        role="admin"
      />

      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-700 text-white shadow-2xl overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`, backgroundSize: "40px 40px" }}></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Settings className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-black mb-1 drop-shadow-lg">{getGreeting()} 👋</h1>
                  <p className="text-purple-100 text-sm font-medium">Panel Administrator</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white/95 mb-2">Admin Dashboard</p>
              <p className="text-purple-200 text-base flex items-center gap-2">
                <School className="w-4 h-4" /> Kelola kelas, jurusan, guru & lihat rekapan
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-white text-right bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="text-5xl font-black tabular-nums mb-2 drop-shadow-lg">{displayTime}</div>
                <div className="text-sm text-purple-100 font-semibold flex items-center justify-end gap-2">
                  <Calendar className="w-4 h-4" />{displayDate}
                </div>
              </div>
              <button
                onClick={() => setShowLogoutAlert(true)}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl transition-all hover:scale-105 flex items-center gap-3 border border-red-400"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: "kelas", label: "Kelas", icon: <School className="w-5 h-5" /> },
            { key: "jurusan", label: "Jurusan", icon: <GraduationCap className="w-5 h-5" /> },
            { key: "guru", label: "Guru", icon: <Users className="w-5 h-5" /> },
            { key: "rekapan", label: "Rekapan", icon: <BarChart2 className="w-5 h-5" /> },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${activeTab === tab.key ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg transform scale-105" : "bg-white text-gray-700 hover:bg-purple-50 shadow-md"}`}>
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab: Kelas ── */}
        {activeTab === "kelas" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-purple-600" /> Tambah Kelas
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Tingkat <span className="text-red-500">*</span></label>
                  <select
                    value={newKelas.tingkat}
                    onChange={e => setNewKelas({ ...newKelas, tingkat: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">-- Pilih Tingkat --</option>
                    <option value="X">X</option>
                    <option value="XI">XI</option>
                    <option value="XII">XII</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Jurusan <span className="text-red-500">*</span></label>
                  <select
                    value={newKelas.jurusanKode}
                    onChange={e => setNewKelas({ ...newKelas, jurusanKode: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">-- Pilih Jurusan --</option>
                    {jurusanList.map(j => (
                      <option key={j.id} value={j.kode}>{j.kode} - {j.nama}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">💡 Tambahkan jurusan di tab Jurusan jika belum ada</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Nomor Kelas <span className="text-red-500">*</span></label>
                  <select
                    value={newKelas.nomor}
                    onChange={e => setNewKelas({ ...newKelas, nomor: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">-- Pilih Nomor --</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                {newKelas.tingkat && newKelas.jurusanKode && newKelas.nomor && (
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg text-center border-2 border-purple-200">
                    <span className="text-xs text-gray-600 block mb-1">Preview Nama Kelas:</span>
                    <p className="font-bold text-purple-700 text-2xl">{newKelas.tingkat} {newKelas.jurusanKode} {newKelas.nomor}</p>
                  </div>
                )}
                <button onClick={handleAddKelas} disabled={addingKelas}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-indigo-700 disabled:bg-gray-400 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
                  {addingKelas ? "Menyimpan..." : "💾 Simpan Kelas"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <School className="w-5 h-5 text-indigo-600" /> Daftar Kelas ({kelasList.length})
              </h2>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {kelasList.map(k => {
                  // Cari kode jurusan dari nama
                  const jurusanData = jurusanList.find(j => j.nama === k.jurusanNama);
                  const displayName = jurusanData 
                    ? `${k.tingkat} ${jurusanData.kode} ${k.nomor}`
                    : k.nama;
                  
                  return (
                    <div key={k.id} className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-gray-800">{displayName}</span>
                        <button onClick={() => handleDeleteKelas(k.id)} className="px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg flex items-center gap-1">
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-600 whitespace-nowrap">Wali Kelas:</span>
                        <select
                          defaultValue={k.waliKelas?.id || ""}
                          onChange={e => handleAssignWali(k.id, e.target.value)}
                          className="flex-1 text-sm px-3 py-1 border border-gray-300 rounded-lg text-gray-900 bg-white"
                        >
                          <option value="">— Belum ada wali —</option>
                          {guruList.map(g => <option key={g.id} value={g.id}>{g.nama}</option>)}
                        </select>
                      </div>
                    </div>
                  );
                })}
                {kelasList.length === 0 && <p className="text-gray-500 text-center py-8">Belum ada kelas</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Jurusan ── */}
        {activeTab === "jurusan" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-600" /> Tambah Jurusan
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Kode Jurusan <span className="text-red-500">*</span></label>
                  <input
                    value={newJurusan.kode}
                    onChange={e => setNewJurusan({ ...newJurusan, kode: e.target.value.toUpperCase() })}
                    placeholder="Contoh: RPL, TKJ, TJKT"
                    className={inputClass + " uppercase font-bold"}
                    maxLength={10}
                  />
                  <p className="text-xs text-gray-500 mt-1">💡 Kode singkat untuk jurusan (maks 10 karakter)</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Nama Lengkap Jurusan <span className="text-red-500">*</span></label>
                  <input
                    value={newJurusan.nama}
                    onChange={e => setNewJurusan({ ...newJurusan, nama: e.target.value })}
                    placeholder="Contoh: Rekayasa Perangkat Lunak"
                    className={inputClass}
                  />
                </div>
                {newJurusan.kode && newJurusan.nama && (
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg text-center border-2 border-blue-200">
                    <span className="text-xs text-gray-600 block mb-1">Preview:</span>
                    <p className="font-bold text-blue-700 text-xl">{newJurusan.kode}</p>
                    <p className="text-sm text-gray-600 mt-1">{newJurusan.nama}</p>
                  </div>
                )}
                <button onClick={handleAddJurusan} disabled={addingJurusan}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-cyan-700 disabled:bg-gray-400 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
                  {addingJurusan ? "Menyimpan..." : "💾 Simpan Jurusan"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" /> Daftar Jurusan ({jurusanList.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto">
                {jurusanList.map(j => {
                  // Hitung kelas yang menggunakan jurusan ini (berdasarkan nama, bukan kode)
                  const kelasCount = kelasList.filter(k => k.jurusanNama === j.nama).length;
                  
                  return (
                    <div key={j.id} className="p-4 bg-blue-50 rounded-lg border border-blue-100 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm font-bold">
                              {j.kode}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 font-medium">{j.nama}</p>
                        </div>
                        <button 
                          onClick={() => handleDeleteJurusan(j.id)} 
                          className="px-2 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-xs hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Hapus
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        {kelasCount} kelas menggunakan
                      </div>
                    </div>
                  );
                })}
                {jurusanList.length === 0 && (
                  <div className="col-span-2 text-center py-12">
                    <div className="text-6xl mb-4">🎓</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Jurusan</h3>
                    <p className="text-gray-500">Tambahkan jurusan terlebih dahulu</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Guru ── */}
        {activeTab === "guru" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-green-600" /> Tambah Guru
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Nama Lengkap <span className="text-red-500">*</span></label>
                  <input
                    value={newGuru.nama}
                    onChange={e => setNewGuru({ ...newGuru, nama: e.target.value })}
                    placeholder="Contoh: Budi Santoso, S.Pd"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">NISN / NIP <span className="text-red-500">*</span></label>
                  <input
                    value={newGuru.nisn}
                    onChange={e => setNewGuru({ ...newGuru, nisn: e.target.value })}
                    placeholder="10 digit angka"
                    maxLength={10}
                    className={inputClass + " font-mono"}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  <input
                    value={newGuru.password}
                    onChange={e => setNewGuru({ ...newGuru, password: e.target.value })}
                    placeholder="Kosongkan = pakai NISN/NIP"
                    className={inputClass}
                  />
                </div>
                <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded-lg">
                  <p className="text-xs text-gray-700">💡 Password default = NISN/NIP jika dikosongkan</p>
                </div>
                <button onClick={handleAddGuru} disabled={addingGuru}
                  className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 disabled:bg-gray-400 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
                  {addingGuru ? "Menyimpan..." : "💾 Simpan Guru"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-green-600" /> Daftar Guru ({guruList.length})
              </h2>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {guruList.map((g, i) => (
                  <div key={g.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 bg-green-200 text-green-700 rounded-full text-sm font-bold flex items-center justify-center">
                        {g.nama.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-gray-800">{g.nama}</p>
                        <p className="text-xs text-gray-500 font-mono">{g.nisn}</p>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteGuru(g.id)} className="px-3 py-1 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg text-sm hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                ))}
                {guruList.length === 0 && <p className="text-gray-500 text-center py-8">Belum ada guru</p>}
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Rekapan ── */}
        {activeTab === "rekapan" && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md p-6 text-white hover:shadow-xl transition-all transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold opacity-90">Total Guru</span>
                  <GraduationCap className="w-8 h-8" />
                </div>
                <div className="text-4xl font-bold">{guruList.length}</div>
                <div className="text-xs opacity-75 mt-1">Guru terdaftar</div>
              </div>

              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-md p-6 text-white hover:shadow-xl transition-all transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold opacity-90">Total Kelas</span>
                  <School className="w-8 h-8" />
                </div>
                <div className="text-4xl font-bold">{kelasList.length}</div>
                <div className="text-xs opacity-75 mt-1">Kelas aktif</div>
              </div>

              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-md p-6 text-white hover:shadow-xl transition-all transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold opacity-90">Wali Kelas</span>
                  <Users className="w-8 h-8" />
                </div>
                <div className="text-4xl font-bold">{kelasList.filter(k => k.waliKelas).length}</div>
                <div className="text-xs opacity-75 mt-1">Sudah ada wali</div>
              </div>

              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-md p-6 text-white hover:shadow-xl transition-all transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold opacity-90">Belum Ada Wali</span>
                  <span className="text-3xl">⚠️</span>
                </div>
                <div className="text-4xl font-bold">{kelasList.filter(k => !k.waliKelas).length}</div>
                <div className="text-xs opacity-75 mt-1">Perlu ditugaskan</div>
              </div>
            </div>

            {/* Rekapan Guru & Kelas */}
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart2 className="w-6 h-6 text-purple-600" /> Rekapan Guru & Kelas yang Dipegang
              </h2>
              
              <div className="space-y-4">
                {guruList.map((guru) => {
                  const kelasYangDipegang = kelasList.filter(k => k.waliKelas?.id === guru.id);
                  
                  return (
                    <div key={guru.id} className="border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md">
                            {guru.nama.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{guru.nama}</h3>
                            <p className="text-sm text-gray-500 font-mono">NIP: {guru.nisn}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-2xl font-bold text-purple-600">{kelasYangDipegang.length}</div>
                          <div className="text-xs text-gray-500">Kelas dipegang</div>
                        </div>
                      </div>

                      {kelasYangDipegang.length > 0 ? (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs font-semibold text-gray-600 mb-2">Wali Kelas:</p>
                          <div className="flex flex-wrap gap-2">
                            {kelasYangDipegang.map(kelas => (
                              <span key={kelas.id} className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-sm font-semibold border border-purple-200">
                                🏫 {kelas.nama}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-sm text-gray-400 italic">Belum menjadi wali kelas</p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {guruList.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">👨‍🏫</div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Guru</h3>
                    <p className="text-gray-500">Tambahkan guru terlebih dahulu di tab Guru</p>
                  </div>
                )}
              </div>
            </div>

            {/* Kelas Tanpa Wali */}
            {kelasList.filter(k => !k.waliKelas).length > 0 && (
              <div className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-orange-800 mb-4 flex items-center gap-2">
                  ⚠️ Kelas Belum Ada Wali ({kelasList.filter(k => !k.waliKelas).length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {kelasList.filter(k => !k.waliKelas).map(kelas => (
                    <div key={kelas.id} className="bg-white border-2 border-orange-300 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">🏫</div>
                      <div className="font-bold text-gray-800">{kelas.nama}</div>
                      <div className="text-xs text-gray-500 mt-1">Perlu wali kelas</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}