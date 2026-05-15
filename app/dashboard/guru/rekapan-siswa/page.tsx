"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, TrendingUp, User, ArrowLeft, Download } from "lucide-react";

interface Siswa {
  id: string;
  nama: string;
  nisn: string;
  kelas: string;
  jurusan: string;
}

interface AbsenRecord {
  id: string;
  tanggal: string;
  status: "HADIR" | "ALPA" | "SAKIT" | "IZIN";
}

interface NilaiRecord {
  id: string;
  pelajaran: string;
  nilai: number;
  tipe: string;
  createdAt: string;
}

export default function RekapanSiswaPage() {
  const router = useRouter();
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [selectedSiswa, setSelectedSiswa] = useState<Siswa | null>(null);
  const [absenList, setAbsenList] = useState<AbsenRecord[]>([]);
  const [nilaiList, setNilaiList] = useState<NilaiRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchNama, setSearchNama] = useState("");

  useEffect(() => {
    fetchSiswa();
  }, []);

  const fetchSiswa = async () => {
    try {
      const res = await fetch("/api/siswa?role=SISWA");
      if (res.ok) {
        const data = await res.json();
        setSiswaList(data);
      }
    } catch (error) {
      console.error("Error fetching siswa:", error);
    }
  };

  const fetchRekapan = async (siswaId: string) => {
    setLoading(true);
    try {
      const [absenRes, nilaiRes] = await Promise.all([
        fetch(`/api/absen/siswa/${siswaId}`),
        fetch(`/api/nilai/siswa/${siswaId}`),
      ]);

      if (absenRes.ok) {
        const absenData = await absenRes.json();
        // API returns { data: [...], stats: {...} }, we need the data array
        setAbsenList(Array.isArray(absenData) ? absenData : (absenData.data || []));
      }

      if (nilaiRes.ok) {
        const nilaiData = await nilaiRes.json();
        // API returns { data: [...], stats: {...} }, we need the data array
        setNilaiList(Array.isArray(nilaiData) ? nilaiData : (nilaiData.data || []));
      }
    } catch (error) {
      console.error("Error fetching rekapan:", error);
      setAbsenList([]);
      setNilaiList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSiswa = (siswa: Siswa) => {
    setSelectedSiswa(siswa);
    fetchRekapan(siswa.id);
  };

  const getAbsenByStatus = (status: string) => {
    if (!Array.isArray(absenList)) return [];
    return absenList.filter((a) => a.status === status);
  };

  const calculateRataRata = () => {
    if (!Array.isArray(nilaiList) || nilaiList.length === 0) return 0;
    const total = nilaiList.reduce((sum, n) => sum + n.nilai, 0);
    return (total / nilaiList.length).toFixed(1);
  };

  const getGradeColor = (nilai: number) => {
    if (nilai >= 90) return "bg-green-100 text-green-800";
    if (nilai >= 80) return "bg-blue-100 text-blue-800";
    if (nilai >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getGradeLabel = (nilai: number) => {
    if (nilai >= 90) return "A";
    if (nilai >= 80) return "B";
    if (nilai >= 70) return "C";
    if (nilai >= 60) return "D";
    return "E";
  };

  const groupNilaiByMapel = () => {
    if (!Array.isArray(nilaiList)) return {};
    const grouped: { [key: string]: NilaiRecord[] } = {};
    nilaiList.forEach((n) => {
      if (!grouped[n.pelajaran]) grouped[n.pelajaran] = [];
      grouped[n.pelajaran].push(n);
    });
    return grouped;
  };

  const getDateRange = () => {
    if (!Array.isArray(absenList) || absenList.length === 0) return null;
    const dates = absenList.map(a => new Date(a.tanggal).getTime());
    const oldest = new Date(Math.min(...dates));
    const newest = new Date(Math.max(...dates));
    return {
      oldest: oldest.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      newest: newest.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
    };
  };

  // Group absensi by week/month for calendar view
  const groupAbsensiByWeek = () => {
    if (!Array.isArray(absenList) || absenList.length === 0) return [];
    
    // Sort by date
    const sorted = [...absenList].sort((a, b) => 
      new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime()
    );
    
    // Group by week
    const weeks: { [key: string]: { date: Date; status: string; dayName: string }[] } = {};
    
    sorted.forEach(absen => {
      const date = new Date(absen.tanggal);
      // Get week number (ISO week)
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay() + 1); // Monday
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeks[weekKey]) weeks[weekKey] = [];
      
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      weeks[weekKey].push({
        date,
        status: absen.status,
        dayName: dayNames[date.getDay()],
      });
    });
    
    return Object.entries(weeks).map(([weekStart, days]) => ({
      weekStart: new Date(weekStart),
      days: days.sort((a, b) => a.date.getTime() - b.date.getTime()),
    }));
  };

  const getStatusIcon = (status: string) => {
    const icons: { [key: string]: { icon: string; color: string } } = {
      HADIR: { icon: '✓', color: 'text-green-600 bg-green-100' },
      SAKIT: { icon: 'S', color: 'text-yellow-600 bg-yellow-100' },
      IZIN: { icon: 'I', color: 'text-blue-600 bg-blue-100' },
      ALPA: { icon: 'A', color: 'text-red-600 bg-red-100' },
    };
    return icons[status] || { icon: '-', color: 'text-gray-400 bg-gray-100' };
  };

  const filteredSiswa = siswaList.filter((s) =>
    s.nama.toLowerCase().includes(searchNama.toLowerCase()) ||
    s.nisn.includes(searchNama)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => router.push("/dashboard/guru")}
                className="flex items-center gap-2 text-white/80 hover:text-white mb-3 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Kembali</span>
              </button>
              <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                📊 Rekapan Siswa
              </h1>
              <p className="text-blue-100">Lihat detail absensi dan nilai per siswa</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Daftar Siswa */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Pilih Siswa
              </h2>

              {/* Search */}
              <input
                type="text"
                value={searchNama}
                onChange={(e) => setSearchNama(e.target.value)}
                placeholder="Cari nama atau NISN..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl mb-4 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                style={{ color: "#111827", backgroundColor: "#FFF" }}
              />

              {/* List Siswa */}
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredSiswa.map((siswa) => (
                  <button
                    key={siswa.id}
                    onClick={() => handleSelectSiswa(siswa)}
                    className={`w-full text-left p-4 rounded-xl transition-all ${
                      selectedSiswa?.id === siswa.id
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                        : "bg-gray-50 hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <div className="font-bold">{siswa.nama}</div>
                    <div className={`text-sm ${selectedSiswa?.id === siswa.id ? "text-blue-100" : "text-gray-500"}`}>
                      {siswa.nisn} • {siswa.kelas} {siswa.jurusan}
                    </div>
                  </button>
                ))}

                {filteredSiswa.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>Tidak ada siswa ditemukan</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Rekapan */}
          <div className="lg:col-span-2">
            {!selectedSiswa ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">👈</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Pilih Siswa</h3>
                <p className="text-gray-600">Pilih siswa dari daftar untuk melihat rekapan lengkap</p>
              </div>
            ) : loading ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
                <p className="text-gray-600">Memuat data...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Info Siswa */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h2 className="text-3xl font-black mb-2">{selectedSiswa.nama}</h2>
                      <div className="space-y-1 text-blue-100">
                        <p>📝 NISN: {selectedSiswa.nisn}</p>
                        <p>🏫 Kelas: {selectedSiswa.kelas} {selectedSiswa.jurusan}</p>
                        {getDateRange() && (
                          <p className="text-sm mt-2 bg-white/10 inline-block px-3 py-1 rounded-lg">
                            📅 Periode: {getDateRange()?.oldest} - {getDateRange()?.newest}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => window.print()}
                      className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span className="font-semibold">Export</span>
                    </button>
                  </div>
                </div>

                {/* Stats Absensi */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Rekapan Absensi
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                      <div className="text-3xl font-black text-green-600">{getAbsenByStatus("HADIR").length}</div>
                      <div className="text-sm text-green-700 font-semibold">✓ Hadir</div>
                    </div>
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                      <div className="text-3xl font-black text-yellow-600">{getAbsenByStatus("SAKIT").length}</div>
                      <div className="text-sm text-yellow-700 font-semibold">⚕ Sakit</div>
                    </div>
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                      <div className="text-3xl font-black text-blue-600">{getAbsenByStatus("IZIN").length}</div>
                      <div className="text-sm text-blue-700 font-semibold">📝 Izin</div>
                    </div>
                    <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                      <div className="text-3xl font-black text-red-600">{getAbsenByStatus("ALPA").length}</div>
                      <div className="text-sm text-red-700 font-semibold">✗ Alpa</div>
                    </div>
                  </div>

                  {/* Calendar View - Absensi per Minggu */}
                  {groupAbsensiByWeek().length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                        📅 Absensi Per Minggu (Tabel Buku Absen)
                      </h4>
                      <div className="space-y-3">
                        {groupAbsensiByWeek().map((week, idx) => {
                          const weekEnd = new Date(week.weekStart);
                          weekEnd.setDate(weekEnd.getDate() + 6);
                          
                          return (
                            <div key={idx} className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4">
                              <div className="text-sm font-bold text-gray-700 mb-3">
                                Minggu {idx + 1}: {week.weekStart.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} - {weekEnd.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                              </div>
                              
                              {/* Days Header */}
                              <div className="grid grid-cols-7 gap-2 mb-2">
                                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => (
                                  <div key={day} className="text-center text-xs font-bold text-gray-600 py-1">
                                    {day}
                                  </div>
                                ))}
                              </div>
                              
                              {/* Days Grid */}
                              <div className="grid grid-cols-7 gap-2">
                                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(dayName => {
                                  const dayData = week.days.find(d => d.dayName === dayName);
                                  const statusInfo = dayData ? getStatusIcon(dayData.status) : { icon: '-', color: 'bg-gray-50 text-gray-300' };
                                  
                                  return (
                                    <div key={dayName} className="relative group">
                                      <div className={`${statusInfo.color} rounded-lg p-3 text-center font-bold text-lg border-2 ${dayData ? 'border-gray-300' : 'border-gray-200'} transition-all hover:scale-105`}>
                                        {statusInfo.icon}
                                      </div>
                                      {dayData && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                          {dayData.date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* Legend */}
                      <div className="mt-4 flex flex-wrap gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-green-100 text-green-600 flex items-center justify-center font-bold">✓</span>
                          <span className="text-gray-700">Hadir</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-yellow-100 text-yellow-600 flex items-center justify-center font-bold">S</span>
                          <span className="text-gray-700">Sakit</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center font-bold">I</span>
                          <span className="text-gray-700">Izin</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-red-100 text-red-600 flex items-center justify-center font-bold">A</span>
                          <span className="text-gray-700">Alpa</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-gray-50 text-gray-300 flex items-center justify-center font-bold border-2 border-gray-200">-</span>
                          <span className="text-gray-700">Tidak ada data</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Detail Absensi per Status */}
                  <div className="space-y-4">
                    {["HADIR", "SAKIT", "IZIN", "ALPA"].map((status) => {
                      const records = getAbsenByStatus(status);
                      if (records.length === 0) return null;

                      const colors = {
                        HADIR: "bg-green-50 border-green-200 text-green-800",
                        SAKIT: "bg-yellow-50 border-yellow-200 text-yellow-800",
                        IZIN: "bg-blue-50 border-blue-200 text-blue-800",
                        ALPA: "bg-red-50 border-red-200 text-red-800",
                      };

                      const icons = {
                        HADIR: "✓",
                        SAKIT: "⚕",
                        IZIN: "📝",
                        ALPA: "✗",
                      };

                      return (
                        <div key={status} className={`border-2 rounded-xl p-4 ${colors[status as keyof typeof colors]}`}>
                          <h4 className="font-bold mb-3 flex items-center gap-2">
                            <span>{icons[status as keyof typeof icons]}</span>
                            {status} ({records.length}x)
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {records.map((record) => (
                              <span key={record.id} className="px-3 py-1.5 bg-white/60 rounded-lg text-sm font-semibold hover:bg-white/80 transition-colors">
                                📅 {new Date(record.tanggal).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stats Nilai */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Rekapan Nilai
                  </h3>

                  {nilaiList.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>Belum ada nilai</p>
                    </div>
                  ) : (
                    <>
                      {/* Summary */}
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4">
                          <div className="text-3xl font-black text-purple-600">{nilaiList.length}</div>
                          <div className="text-sm text-purple-700 font-semibold">Total Nilai</div>
                        </div>
                        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                          <div className="text-3xl font-black text-green-600">{calculateRataRata()}</div>
                          <div className="text-sm text-green-700 font-semibold">Rata-rata</div>
                        </div>
                        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                          <div className="text-3xl font-black text-blue-600">
                            {getGradeLabel(Number(calculateRataRata()))}
                          </div>
                          <div className="text-sm text-blue-700 font-semibold">Grade</div>
                        </div>
                      </div>

                      {/* Nilai per Mapel */}
                      <div className="space-y-4">
                        {Object.entries(groupNilaiByMapel()).map(([mapel, nilaiItems]) => {
                          const avg = (nilaiItems.reduce((sum, n) => sum + n.nilai, 0) / nilaiItems.length).toFixed(1);
                          return (
                            <div key={mapel} className="border-2 border-gray-200 rounded-xl p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-bold text-gray-800">📚 {mapel}</h4>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-gray-600">Rata-rata:</span>
                                  <span className={`px-3 py-1 rounded-lg font-bold ${getGradeColor(Number(avg))}`}>
                                    {avg} ({getGradeLabel(Number(avg))})
                                  </span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {nilaiItems.map((nilai) => (
                                  <div key={nilai.id} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-semibold text-gray-600 bg-white px-2 py-1 rounded">{nilai.tipe}</span>
                                      <span className="text-2xl font-black text-blue-600">{nilai.nilai}</span>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                      <span>📅</span>
                                      <span className="font-medium">
                                        {new Date(nilai.createdAt).toLocaleDateString("id-ID", {
                                          day: "numeric",
                                          month: "short",
                                          year: "numeric",
                                        })}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
