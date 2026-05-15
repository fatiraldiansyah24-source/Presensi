"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Siswa {
  id: string;
  nama: string;
  nisn: string;
  kelas: string;
  jurusan: string;
  jenis_kelamin: string; 
}

interface AbsenRecord {
  userId: string;
  status: "HADIR" | "ALPA" | "SAKIT" | "IZIN";
  tanggal: string;
  user: {
    id: string;
    nama: string;
    nisn: string;
  };
}

export default function AbsenSiswa() {
  const router = useRouter();

  const [status, setStatus] = useState("loading");
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [filteredSiswaList, setFilteredSiswaList] = useState<Siswa[]>([]);
  const [absenMap, setAbsenMap] = useState<{ [userId: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState("");
  const [selectedJurusan, setSelectedJurusan] = useState("");
  const [searchNama, setSearchNama] = useState("");
  
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: "long", 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    };
    return date.toLocaleDateString("id-ID", options);
  };

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        if (res.ok) {
          const data = await res.json();
          setStatus("authenticated");
          const kelas = data?.user?.kelas;
          const jurusan = data?.user?.jurusan;
          if (kelas && jurusan) {
            setSelectedKelas(kelas);
            setSelectedJurusan(jurusan);
            fetchData(kelas, jurusan, selectedDate);
          }
        } else {
          setStatus("unauthenticated");
          router.push("/login");
        }
      } catch {
        setStatus("unauthenticated");
        router.push("/login");
      }
    };
    fetchSession();
  }, [router]);

  useEffect(() => {
    if (searchNama.trim() === "") {
      setFilteredSiswaList(siswaList);
    } else {
      setFilteredSiswaList(
        siswaList.filter((s) => s.nama.toLowerCase().includes(searchNama.toLowerCase()))
      );
    }
  }, [searchNama, siswaList]);

  const fetchData = async (kelas: string, jurusan: string, tanggal: string) => {
    setLoading(true);
    setSearchNama("");

    try {
      const [siswaRes, absenRes] = await Promise.all([
        fetch(`/api/siswa?kelas=${kelas}&jurusan=${jurusan}`),
        fetch(`/api/absen?kelas=${kelas}&jurusan=${jurusan}&tanggal=${tanggal}`),
      ]);

      if (!siswaRes.ok) throw new Error();
      const siswaData = await siswaRes.json();
      if (Array.isArray(siswaData) && siswaData.length > 0) {
        setSiswaList(siswaData);
        setFilteredSiswaList(siswaData);
      } else {
        setSiswaList([]);
        setFilteredSiswaList([]);
      }

      if (absenRes.ok) {
        const absenData: AbsenRecord[] = await absenRes.json();
        const map: { [userId: string]: string } = {};
        absenData.forEach((a) => { map[a.userId] = a.status; });
        setAbsenMap(map);
      }
    } catch {
      alert("Gagal mengambil data");
      setSiswaList([]);
      setFilteredSiswaList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    router.push("/login");
  };

  const getStatusBadge = (userId: string) => {
    const s = absenMap[userId];
    if (!s) return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-500">Belum Dicatat</span>;
    const styles: { [key: string]: string } = {
      HADIR: "bg-green-100 text-green-700",
      SAKIT: "bg-yellow-100 text-yellow-700",
      ALPA: "bg-red-100 text-red-700",
      IZIN:  "bg-blue-100 text-blue-700",
    };
    const icons: { [key: string]: string } = {
      HADIR: "✓",
      SAKIT: "⚕",
      ALPA: "✗",
      IZIN:  "📄",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold ${styles[s] || "bg-gray-100 text-gray-500"}`}>
        {icons[s]} {s}
      </span>
    );
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-xl font-semibold text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => router.push("/dashboard/siswa")} className="text-white hover:text-blue-200 flex items-center gap-2">
                <span className="text-xl">←</span>
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-8 w-px bg-blue-400"></div>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span>📋</span>Riwayat Absensi
                </h1>
                <p className="text-sm text-blue-200 mt-1">
                  Kelas {selectedKelas} {selectedJurusan} — {formatDateDisplay(selectedDate)}
                </p>
              </div>
            </div>
            <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold">Logout</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Filter */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">📅 Pilih Tanggal</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  fetchData(selectedKelas, selectedJurusan, e.target.value);
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 font-semibold focus:ring-2 focus:ring-blue-500"
                style={{ color: '#111827', backgroundColor: '#FFF' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cari Nama</label>
              <input
                type="text"
                value={searchNama}
                onChange={(e) => setSearchNama(e.target.value)}
                placeholder="Ketik nama..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                style={{ color: '#111827', backgroundColor: '#FFF' }}
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={() => fetchData(selectedKelas, selectedJurusan, selectedDate)}
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-semibold"
              >
                {loading ? "Loading..." : "🔄 Refresh"}
              </button>
            </div>
          </div>

          {siswaList.length > 0 && (
            <div className="mt-4 flex gap-3 flex-wrap">
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg text-sm font-semibold">
                📊 Total: {siswaList.length}
              </div>
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-semibold">
                ✓ Hadir: {Object.values(absenMap).filter(s => s === "HADIR").length}
              </div>
              <div className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg text-sm font-semibold">
                ⚕ Sakit: {Object.values(absenMap).filter(s => s === "SAKIT").length}
              </div>
              <div className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold">
                ✗ Alpa: {Object.values(absenMap).filter(s => s === "ALPA").length}
              </div>
              <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">
                📄 Izin: {Object.values(absenMap).filter(s => s === "IZIN").length}
              </div>
            </div>
          )}
        </div>

        {/* Tabel */}
        {filteredSiswaList.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                👥 Daftar Siswa Kelas {selectedKelas} {selectedJurusan}
                <span className="text-sm font-normal bg-white/20 px-3 py-1 rounded-full">
                  {new Date(selectedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b-2">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">No</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">NISN</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Nama</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700">L/P</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700">
                      Status Absensi
                      <div className="text-xs font-normal text-gray-500 mt-1">
                        {new Date(selectedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredSiswaList.map((siswa, index) => (
                    <tr key={siswa.id} className="hover:bg-blue-50">
                      <td className="px-6 py-4 text-gray-800 font-medium">{index + 1}</td>
                      <td className="px-6 py-4 text-gray-600 font-mono">{siswa.nisn}</td>
                      <td className="px-6 py-4 text-gray-800 font-semibold">{siswa.nama}</td>
                      {/* ✅ FIX: tampilkan jenis_kelamin sama persis kayak di AbsenGuru */}
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          siswa.jenis_kelamin === "L"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-pink-100 text-pink-700"
                        }`}>
                          {siswa.jenis_kelamin === "L" ? "♂ L" : "♀ P"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">{getStatusBadge(siswa.id)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {siswaList.length === 0 && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Tidak ada data siswa</h3>
            <p className="text-gray-600">Data siswa untuk kelas {selectedKelas} {selectedJurusan} belum tersedia</p>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-5xl mb-4">⏳</div>
            <h3 className="text-xl font-bold text-gray-800">Memuat data...</h3>
          </div>
        )}
      </div>
    </div>
  );
}