"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface JadwalItem {
  id: string;
  hari: string;
  mapel: string;
  guru: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  kelas: string;
  jurusan: string;
}

export default function JadwalSiswa() {
  const { data: session } = useSession();
  const [jadwalList, setJadwalList] = useState<JadwalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHari, setSelectedHari] = useState<string>("");

  const hariOptions = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  useEffect(() => {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const today = days[new Date().getDay()];
    setSelectedHari(today);
  }, []);

  useEffect(() => {
    if (session?.user?.kelas && session?.user?.jurusan && selectedHari) {
      fetchJadwal();
    }
  }, [session, selectedHari]);

  const fetchJadwal = async () => {
    setLoading(true);
    try {
      const kelasLengkap = session?.user?.kelas; // e.g., "X RPL 1"
      const jurusan = session?.user?.jurusan; // e.g., "RPL"
      
      console.log("DEBUG - Siswa kelas:", kelasLengkap);
      console.log("DEBUG - Siswa jurusan:", jurusan);
      
      // Extract tingkat from kelas lengkap (e.g., "X" from "X RPL 1")
      // Handle different formats: "X RPL 1", "X", "XI RPL 2", etc.
      let tingkat = kelasLengkap;
      if (kelasLengkap?.includes(" ")) {
        tingkat = kelasLengkap.split(" ")[0]; // Get first part (X, XI, XII)
      }
      
      console.log("DEBUG - Extracted tingkat:", tingkat);
      
      // Add cache-busting timestamp to prevent stale data
      const timestamp = new Date().getTime();
      const queryUrl = `/api/jadwal?kelas=${tingkat}&jurusan=${jurusan}&hari=${selectedHari}&_t=${timestamp}`;
      console.log("DEBUG - Query URL:", queryUrl);

      const res = await fetch(queryUrl, {
        cache: 'no-store', // Disable cache
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      console.log("DEBUG - Response status:", res.status);

      if (res.ok) {
        const data = await res.json();
        console.log("DEBUG - Jadwal data:", data);
        const sorted = Array.isArray(data)
          ? data.sort((a: JadwalItem, b: JadwalItem) =>
              a.jamMulai.localeCompare(b.jamMulai)
            )
          : [];
        setJadwalList(sorted);
      } else {
        console.error("DEBUG - Response not OK:", await res.text());
        setJadwalList([]);
      }
    } catch (error) {
      console.error("Error fetching jadwal:", error);
      setJadwalList([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = (start: string, end: string) => {
    const [startH, startM] = start.split(":").map(Number);
    const [endH, endM] = end.split(":").map(Number);
    const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    if (hours > 0 && minutes > 0) return `${hours}j ${minutes}m`;
    if (hours > 0) return `${hours} jam`;
    return `${minutes} menit`;
  };

  const getTodayClass = () => {
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const today = days[new Date().getDay()];
    return today;
  };

  const isToday = selectedHari === getTodayClass();

  const totalDuration = jadwalList.reduce((acc, item) => {
    const [startH, startM] = item.jamMulai.split(":").map(Number);
    const [endH, endM] = item.jamSelesai.split(":").map(Number);
    return acc + ((endH * 60 + endM) - (startH * 60 + startM));
  }, 0);

  const totalHours = Math.floor(totalDuration / 60);
  const totalMinutes = totalDuration % 60;

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .slide-up { animation: slideUp 0.5s ease-out; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .pulse { animation: pulse 2s ease-in-out infinite; }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                  📅 Jadwal Pelajaran
                </h1>
                <p className="text-blue-100">
                  Kelas {session?.user?.kelas} {session?.user?.jurusan}
                </p>
              </div>
              <button
                onClick={() => (window.location.href = "/dashboard/siswa")}
                className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                ← Kembali
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="space-y-6 slide-up">
            {/* Filter Hari */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  🗓️ Pilih Hari
                </h2>
                <div className="flex items-center gap-2">
                  {isToday && (
                    <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 pulse">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Hari Ini
                    </span>
                  )}
                  <button
                    onClick={fetchJadwal}
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition-all flex items-center gap-2"
                    title="Refresh jadwal"
                  >
                    <span className={loading ? "animate-spin" : ""}>🔄</span>
                    {loading ? "Loading..." : "Refresh"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {hariOptions.map((hari) => {
                  const isActive = selectedHari === hari;
                  const isTodayHari = hari === getTodayClass();
                  return (
                    <button
                      key={hari}
                      onClick={() => setSelectedHari(hari)}
                      className={`px-4 py-3 rounded-xl font-bold transition-all transform hover:scale-105
                        ${
                          isActive
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                            : isTodayHari
                            ? "bg-green-50 text-green-700 border-2 border-green-300 hover:bg-green-100"
                            : "bg-gray-50 text-gray-700 border-2 border-gray-200 hover:bg-gray-100"
                        }
                      `}
                    >
                      {hari}
                      {isTodayHari && !isActive && (
                        <span className="block text-xs mt-0.5 font-normal">Hari ini</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stats Summary */}
            {!loading && jadwalList.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-5 text-white">
                  <div className="text-xs font-semibold opacity-80 mb-1">Total Mata Pelajaran</div>
                  <div className="text-4xl font-bold">{jadwalList.length}</div>
                  <div className="text-xs opacity-70 mt-1">Pelajaran</div>
                </div>

                <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-5 text-white">
                  <div className="text-xs font-semibold opacity-80 mb-1">Total Durasi</div>
                  <div className="text-4xl font-bold">
                    {totalHours > 0 ? `${totalHours}j` : `${totalMinutes}m`}
                  </div>
                  <div className="text-xs opacity-70 mt-1">
                    {totalHours > 0 && totalMinutes > 0 ? `${totalMinutes}m lagi` : "Total waktu"}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-5 text-white">
                  <div className="text-xs font-semibold opacity-80 mb-1">Mulai Pelajaran</div>
                  <div className="text-4xl font-bold">{jadwalList[0]?.jamMulai || "-"}</div>
                  <div className="text-xs opacity-70 mt-1">Jam pertama</div>
                </div>

                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg p-5 text-white">
                  <div className="text-xs font-semibold opacity-80 mb-1">Selesai Pelajaran</div>
                  <div className="text-4xl font-bold">
                    {jadwalList[jadwalList.length - 1]?.jamSelesai || "-"}
                  </div>
                  <div className="text-xs opacity-70 mt-1">Jam terakhir</div>
                </div>
              </div>
            )}

            {/* Jadwal List */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  📚 Jadwal {selectedHari}
                </h3>
              </div>

              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-block animate-spin text-6xl mb-4">⏳</div>
                  <p className="text-gray-600 font-medium">Memuat jadwal...</p>
                </div>
              ) : jadwalList.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-6xl mb-4">📭</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Tidak Ada Jadwal
                  </h3>
                  <p className="text-gray-600">
                    Tidak ada pelajaran di hari {selectedHari}. Saatnya istirahat! 🎉
                  </p>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  {jadwalList.map((jadwal, index) => (
                    <div
                      key={jadwal.id}
                      className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-100 hover:border-blue-300 hover:shadow-lg transition-all"
                    >
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-blue-600 text-white w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg">
                            {index + 1}
                          </div>
                          <div>
                            <h4 className="text-2xl font-bold text-gray-900 mb-1">
                              {jadwal.mapel}
                            </h4>
                            <p className="text-gray-600 text-sm flex items-center gap-2">
                              <span>👨‍🏫</span>
                              <span className="font-semibold">{jadwal.guru}</span>
                            </p>
                          </div>
                        </div>
                        <span className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md">
                          {jadwal.ruangan || "TBA"}
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white rounded-lg p-4 border border-blue-100">
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 text-blue-600 w-10 h-10 rounded-lg flex items-center justify-center">
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              viewBox="0 0 24 24"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
                            </svg>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500 font-medium">Waktu</div>
                            <div className="text-lg font-bold text-gray-900">
                              {jadwal.jamMulai} - {jadwal.jamSelesai}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="bg-purple-100 text-purple-600 w-10 h-10 rounded-lg flex items-center justify-center">
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500 font-medium">Durasi</div>
                            <div className="text-lg font-bold text-gray-900">
                              {calculateDuration(jadwal.jamMulai, jadwal.jamSelesai)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="bg-green-100 text-green-600 w-10 h-10 rounded-lg flex items-center justify-center">
                            <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500 font-medium">Ruangan</div>
                            <div className="text-lg font-bold text-gray-900">
                              {jadwal.ruangan || "Belum ditentukan"}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Info Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex items-start gap-4">
                <div className="text-4xl">💡</div>
                <div>
                  <h3 className="text-xl font-bold mb-2">Tips Belajar</h3>
                  <p className="text-blue-100">
                    Siapkan buku dan alat tulis sebelum pelajaran dimulai. Jangan lupa sarapan dan
                    istirahat yang cukup! 📚✨
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}