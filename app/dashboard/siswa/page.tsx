"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  BarChart2, CheckCircle, ClipboardList, FileText, Zap, Calendar, User,
  Bell, Clock, LogOut, GraduationCap, Backpack, CreditCard, CalendarOff,
  Loader2, TrendingUp, Umbrella, XCircle, HelpCircle, Stethoscope, Dumbbell,
} from "lucide-react";
import LogoutAlert from "@/app/components/LogoutAlert";

interface DashboardStats {
  totalAbsen: number;
  totalNilai: number;
  rataRataNilai: number;
  kehadiranPersen: number;
}

interface JadwalHariIni {
  id: string;
  mapel: string;
  guru: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
}

interface NilaiTerbaru {
  id: string;
  mapel: string;
  nilai: number;
  jenis: string;
  tanggal: string;
}

interface AbsensiTerbaru {
  id: string;
  tanggal: string;
  status: "Hadir" | "Sakit" | "Izin" | "Alpa";
  keterangan?: string;
}

export default function SiswaDashboard() {
  const { data: session } = useSession();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalAbsen: 0, totalNilai: 0, rataRataNilai: 0, kehadiranPersen: 0,
  });
  const [jadwalHariIni, setJadwalHariIni] = useState<JadwalHariIni[]>([]);
  const [nilaiTerbaru, setNilaiTerbaru] = useState<NilaiTerbaru[]>([]);
  const [absensiTerbaru, setAbsensiTerbaru] = useState<AbsensiTerbaru[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      fetchDashboardData();
      const interval = setInterval(fetchDashboardData, 30000);
      return () => clearInterval(interval);
    }
  }, [session]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchStats(), fetchJadwalHariIni(), fetchNilaiTerbaru(), fetchAbsensiTerbaru()]);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const [absenRes, nilaiRes] = await Promise.all([
        fetch(`/api/absen/siswa/${session?.user?.id}`),
        fetch(`/api/nilai/siswa/${session?.user?.id}`),
      ]);
      if (absenRes.ok && nilaiRes.ok) {
        const [absenData, nilaiData] = await Promise.all([absenRes.json(), nilaiRes.json()]);
        const totalAbsen = Array.isArray(absenData) ? absenData.length : 0;
        const hadir = Array.isArray(absenData) ? absenData.filter((a: any) => a.status === "Hadir").length : 0;
        const nilaiArray = Array.isArray(nilaiData) ? nilaiData : [];
        const totalNilai = nilaiArray.length;
        const rataRata = totalNilai > 0 ? nilaiArray.reduce((sum: number, n: any) => sum + (n.nilai || 0), 0) / totalNilai : 0;
        setStats({ totalAbsen, totalNilai, rataRataNilai: Math.round(rataRata), kehadiranPersen: totalAbsen > 0 ? Math.round((hadir / totalAbsen) * 100) : 0 });
      }
    } catch (error) { console.error("Error fetching stats:", error); }
  };

  const fetchJadwalHariIni = async () => {
    try {
      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const today = days[new Date().getDay()];
      const res = await fetch(`/api/jadwal?kelas=${session?.user?.kelas}&jurusan=${session?.user?.jurusan}&hari=${today}`);
      if (res.ok) { const data = await res.json(); setJadwalHariIni(Array.isArray(data) ? data : []); }
    } catch (error) { console.error("Error fetching jadwal:", error); }
  };

  const fetchNilaiTerbaru = async () => {
    try {
      const res = await fetch(`/api/nilai/siswa/${session?.user?.id}?limit=5`);
      if (res.ok) { const data = await res.json(); setNilaiTerbaru(Array.isArray(data) ? data : []); }
    } catch (error) { console.error("Error fetching nilai:", error); }
  };

  const fetchAbsensiTerbaru = async () => {
    try {
      const res = await fetch(`/api/absen/siswa/${session?.user?.id}?limit=5`);
      if (res.ok) { const data = await res.json(); setAbsensiTerbaru(Array.isArray(data) ? data : []); }
    } catch (error) { console.error("Error fetching absensi:", error); }
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Hadir": return "bg-green-100 text-green-800 border-green-300";
      case "Sakit": return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "Izin": return "bg-blue-100 text-blue-800 border-blue-300";
      case "Alpa": return "bg-red-100 text-red-800 border-red-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Hadir": return <CheckCircle className="w-8 h-8 text-green-600" />;
      case "Sakit": return <Stethoscope className="w-8 h-8 text-yellow-600" />;
      case "Izin": return <FileText className="w-8 h-8 text-blue-600" />;
      case "Alpa": return <XCircle className="w-8 h-8 text-red-600" />;
      default: return <HelpCircle className="w-8 h-8 text-gray-600" />;
    }
  };

  const getNilaiColor = (nilai: number) => {
    if (nilai >= 85) return "text-green-600";
    if (nilai >= 75) return "text-blue-600";
    if (nilai >= 65) return "text-yellow-600";
    return "text-red-600";
  };

  const getNilaiGrade = (nilai: number) => {
    if (nilai >= 90) return "A";
    if (nilai >= 80) return "B";
    if (nilai >= 70) return "C";
    if (nilai >= 60) return "D";
    return "E";
  };

  const statsConfig = [
    { label: "Rata-rata Nilai", value: stats.rataRataNilai, icon: <BarChart2 className="w-7 h-7 text-purple-500" />, bg: "bg-purple-100", color: "text-purple-600", border: "border-purple-500", suffix: "" },
    { label: "Kehadiran", value: stats.kehadiranPersen, icon: <CheckCircle className="w-7 h-7 text-green-500" />, bg: "bg-green-100", color: "text-green-600", border: "border-green-500", suffix: "%" },
    { label: "Total Absensi", value: stats.totalAbsen, icon: <ClipboardList className="w-7 h-7 text-blue-500" />, bg: "bg-blue-100", color: "text-blue-600", border: "border-blue-500", suffix: "x" },
    { label: "Nilai Terinput", value: stats.totalNilai, icon: <FileText className="w-7 h-7 text-orange-500" />, bg: "bg-orange-100", color: "text-orange-600", border: "border-orange-500", suffix: "" },
  ];

  const menuConfig = [
    { title: "Lihat Nilai", desc: "Cek semua nilai kamu", icon: <BarChart2 className="w-7 h-7 text-white" />, bg: "bg-purple-500", border: "hover:border-purple-400", link: "/dashboard/siswa/nilai" },
    { title: "Riwayat Absensi", desc: "Cek kehadiran kamu", icon: <ClipboardList className="w-7 h-7 text-white" />, bg: "bg-blue-500", border: "hover:border-blue-400", link: "/dashboard/siswa/absen" },
    { title: "Jadwal Pelajaran", desc: "Lihat jadwal minggu ini", icon: <Calendar className="w-7 h-7 text-white" />, bg: "bg-green-500", border: "hover:border-green-400", link: "/dashboard/siswa/jadwal" },
    { title: "Profil Saya", desc: "Update data pribadi", icon: <User className="w-7 h-7 text-white" />, bg: "bg-orange-500", border: "hover:border-orange-400", link: "/dashboard/siswa/profil" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">

      {/* Logout Alert */}
      <LogoutAlert
        isOpen={showLogoutAlert}
        onConfirm={() => signOut({ callbackUrl: "/login" })}
        onCancel={() => setShowLogoutAlert(false)}
        userName={session?.user?.nama}
        role="siswa"
      />

      {/* Header */}
      <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-700 text-white shadow-2xl overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`, backgroundSize: "40px 40px" }}></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-black mb-1 drop-shadow-lg">{getGreeting()} 👋</h1>
                  <p className="text-purple-100 text-sm font-medium">Portal Siswa - Pantau Perkembanganmu</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white/95 mb-2">{session?.user?.nama || "Loading..."}</p>
              <div className="flex items-center gap-4 text-purple-200 text-base">
                <span className="flex items-center gap-2"><Backpack className="w-4 h-4" /> Kelas {session?.user?.kelas} {session?.user?.jurusan}</span>
                <span className="flex items-center gap-2"><CreditCard className="w-4 h-4" /> NISN: {session?.user?.nisn}</span>
              </div>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsConfig.map((stat, i) => (
            <div key={i} className={`bg-white rounded-xl shadow-md p-6 border-l-4 ${stat.border} hover:shadow-xl transition-all transform hover:-translate-y-1`}>
              <div className="flex justify-between items-center mb-2">
                <div className={`${stat.bg} p-3 rounded-xl`}>{stat.icon}</div>
                <span className={`text-4xl font-bold ${stat.color}`}>
                  {loading ? <Loader2 className="w-8 h-8 animate-spin opacity-50" /> : `${stat.value}${stat.suffix}`}
                </span>
              </div>
              <p className="text-gray-600 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Menu */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-500" /> Menu Cepat
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {menuConfig.map((menu, i) => (
              <a key={i} href={menu.link} className={`group bg-gray-50 hover:bg-white rounded-xl p-6 border-2 border-gray-200 ${menu.border} hover:shadow-lg transition-all`}>
                <div className={`${menu.bg} w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>{menu.icon}</div>
                <h3 className="font-bold text-gray-800 mb-1">{menu.title}</h3>
                <p className="text-sm text-gray-600">{menu.desc}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Jadwal & Nilai */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-purple-500" /> Jadwal Hari Ini
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {loading ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-400" /><span>Loading...</span>
                </div>
              ) : jadwalHariIni.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl flex flex-col items-center gap-3">
                  <CalendarOff className="w-12 h-12 text-gray-300" />
                  <p className="text-gray-600 font-medium">Tidak ada jadwal hari ini</p>
                  <p className="text-sm text-gray-500">Saatnya istirahat atau belajar mandiri!</p>
                </div>
              ) : (
                jadwalHariIni.map((jadwal, i) => (
                  <div key={i} className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border-l-4 border-purple-500 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg">{jadwal.mapel}</h3>
                        <p className="text-sm text-gray-600">Guru: {jadwal.guru || "-"}</p>
                      </div>
                      <span className="bg-purple-500 text-white text-xs px-3 py-1 rounded-full font-semibold">{jadwal.ruangan || "-"}</span>
                    </div>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-400" /> {jadwal.jamMulai} - {jadwal.jamSelesai}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-green-500" /> Nilai Terbaru
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {loading ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-green-400" /><span>Loading...</span>
                </div>
              ) : nilaiTerbaru.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl flex flex-col items-center gap-3">
                  <FileText className="w-12 h-12 text-gray-300" />
                  <p className="text-gray-600 font-medium">Belum ada nilai</p>
                  <p className="text-sm text-gray-500">Nilai akan muncul setelah guru menginput</p>
                </div>
              ) : (
                nilaiTerbaru.map((nilai) => (
                  <div key={nilai.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{nilai.mapel}</h3>
                      <p className="text-sm text-gray-600">{nilai.jenis} • {new Date(nilai.tanggal).toLocaleDateString("id-ID")}</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-black ${getNilaiColor(nilai.nilai)}`}>{nilai.nilai}</div>
                      <div className="text-sm font-bold text-gray-500">Grade {getNilaiGrade(nilai.nilai)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Absensi Terbaru */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-blue-500" /> Riwayat Absensi Terbaru
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {loading ? (
              <div className="col-span-full text-center py-12 flex flex-col items-center gap-3 text-gray-500">
                <Loader2 className="w-8 h-8 animate-spin text-blue-400" /><span>Loading...</span>
              </div>
            ) : absensiTerbaru.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl flex flex-col items-center gap-3">
                <CalendarOff className="w-12 h-12 text-gray-300" />
                <p className="text-gray-600 font-medium">Belum ada data absensi</p>
              </div>
            ) : (
              absensiTerbaru.map((absen) => (
                <div key={absen.id} className={`rounded-lg p-4 border-2 ${getStatusColor(absen.status)} hover:shadow-md transition-shadow`}>
                  <div className="text-center">
                    <div className="flex justify-center mb-2">{getStatusIcon(absen.status)}</div>
                    <p className="font-bold text-sm mb-1">{absen.status}</p>
                    <p className="text-xs opacity-75">{new Date(absen.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Motivasi */}
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 p-3 rounded-xl"><Dumbbell className="w-7 h-7 text-white" /></div>
            <div>
              <h3 className="text-xl font-bold mb-2">Motivasi Hari Ini</h3>
              <p className="text-purple-50">&quot;Kesuksesan adalah hasil dari persiapan, kerja keras, dan belajar dari kegagalan.&quot; - Terus semangat belajar! 🚀</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}