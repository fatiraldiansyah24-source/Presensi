"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  Users,
  BookOpen,
  ClipboardCheck,
  BarChart2,
  Zap,
  ClipboardList,
  Calendar,
  User,
  Bell,
  Clock,
  LogOut,
  GraduationCap,
  Lightbulb,
  Loader2,
  CalendarOff,
  FileText,
  MapPin,
} from "lucide-react";
import LogoutAlert from "@/app/components/LogoutAlert";

interface DashboardStats {
  totalSiswa: number;
  totalJadwal: number;
  absenHariIni: number;
  nilaiDiinput: number;
}

interface JadwalHariIni {
  id: string;
  mapel: string;
  kelas: string;
  jurusan: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
}

interface RecentActivity {
  id: string;
  action: string;
  detail: string;
  time: string;
  type: "absen" | "nilai" | "jadwal" | "jadwal-today";
}

export default function GuruDashboard() {
  const { data: session } = useSession();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalSiswa: 0,
    totalJadwal: 0,
    absenHariIni: 0,
    nilaiDiinput: 0,
  });
  const [jadwalHariIni, setJadwalHariIni] = useState<JadwalHariIni[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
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
      await Promise.all([fetchStats(), fetchJadwalHariIni(), fetchRecentActivity()]);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const [siswaRes, jadwalRes, absenRes, nilaiRes] = await Promise.all([
        fetch("/api/siswa"),
        fetch(`/api/jadwal?guruId=${session?.user?.id}`),
        fetch(`/api/absen?date=${new Date().toISOString().split("T")[0]}`),
        fetch(`/api/nilai`),
      ]);
      const [siswaData, jadwalData, absenData, nilaiData] = await Promise.all([
        siswaRes.json(),
        jadwalRes.json(),
        absenRes.json(),
        nilaiRes.json(),
      ]);
      setStats({
        totalSiswa: Array.isArray(siswaData) ? siswaData.length : 0,
        totalJadwal: Array.isArray(jadwalData) ? jadwalData.length : 0,
        absenHariIni: Array.isArray(absenData) ? absenData.length : 0,
        nilaiDiinput: Array.isArray(nilaiData) ? nilaiData.length : 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchJadwalHariIni = async () => {
    try {
      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const today = days[new Date().getDay()];
      const res = await fetch(`/api/jadwal?guruId=${session?.user?.id}&hari=${today}`);
      if (res.ok) {
        const data = await res.json();
        setJadwalHariIni(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Error fetching jadwal:", error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const activities: RecentActivity[] = [];
      const [absenRes, nilaiRes, jadwalRes] = await Promise.all([
        fetch(`/api/absen/recent?limit=5`),
        fetch(`/api/nilai/recent?limit=5`),
        fetch(`/api/jadwal?guruId=${session?.user?.id}`),
      ]);
      if (absenRes.ok) {
        const absenData = await absenRes.json();
        if (Array.isArray(absenData) && absenData.length > 0) {
          absenData.forEach((absen: any) => {
            activities.push({
              id: absen.id,
              action: "Input Absensi",
              detail: `${absen.user?.nama || "Siswa"} - ${absen.kelas || ""} ${absen.jurusan || ""} (${absen.status || ""})`,
              time: formatTimeAgo(new Date(absen.tanggal)),
              type: "absen",
            });
          });
        }
      }
      if (nilaiRes.ok) {
        const nilaiData = await nilaiRes.json();
        if (Array.isArray(nilaiData) && nilaiData.length > 0) {
          nilaiData.forEach((nilai: any) => {
            activities.push({
              id: nilai.id,
              action: "Input Nilai",
              detail: `${nilai.user?.nama || "Siswa"} - ${nilai.pelajaran || "Pelajaran"}: ${nilai.nilai || "-"}`,
              time: formatTimeAgo(new Date(nilai.createdAt)),
              type: "nilai",
            });
          });
        }
      }
      if (jadwalRes.ok) {
        const jadwalData = await jadwalRes.json();
        if (Array.isArray(jadwalData) && jadwalData.length > 0) {
          const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
          const today = days[new Date().getDay()];
          const jadwalHariIniList = jadwalData.filter((j: any) => j.hari === today);
          const jadwalLain = jadwalData.filter((j: any) => j.hari !== today);
          [...jadwalHariIniList, ...jadwalLain].slice(0, 10).forEach((jadwal: any) => {
            const isToday = jadwal.hari === today;
            activities.push({
              id: jadwal.id,
              action: isToday ? "Jadwal Hari Ini" : "Jadwal Mengajar",
              detail: `${jadwal.mapel || "Mata Pelajaran"} - Kelas ${jadwal.kelas || ""} ${jadwal.jurusan || ""} (${jadwal.hari}) • ${jadwal.jamMulai}-${jadwal.jamSelesai}`,
              time: isToday ? "Hari ini" : jadwal.hari,
              type: isToday ? "jadwal-today" : "jadwal",
            });
          });
        }
      }
      activities.sort((a, b) => {
        if (a.time === "Baru saja") return -1;
        if (b.time === "Baru saja") return 1;
        if (a.time === "Hari ini") return -1;
        if (b.time === "Hari ini") return 1;
        return 0;
      });
      setRecentActivity(activities.slice(0, 10));
    } catch (error) {
      console.error("Error fetching activity:", error);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    return `${diffDays} hari lalu`;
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

  const getActivityIcon = (type: RecentActivity["type"]) => {
    switch (type) {
      case "absen": return <ClipboardList className="w-5 h-5 text-blue-500" />;
      case "nilai": return <BarChart2 className="w-5 h-5 text-green-500" />;
      case "jadwal-today": return <MapPin className="w-5 h-5 text-orange-500" />;
      case "jadwal": return <Calendar className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">

      {/* Logout Alert */}
      <LogoutAlert
        isOpen={showLogoutAlert}
        onConfirm={() => signOut({ callbackUrl: "/login" })}
        onCancel={() => setShowLogoutAlert(false)}
        userName={session?.user?.nama}
        role="guru"
      />

      {/* Header */}
      <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl overflow-hidden">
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
                  <p className="text-blue-100 text-sm font-medium">Selamat datang kembali</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-white/95 mb-2">{session?.user?.nama || "Loading..."}</p>
              <p className="text-blue-200 text-base flex items-center gap-2">
                <Zap className="w-4 h-4" /> Semangat mengajar hari ini!
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-white text-right bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="text-5xl font-black tabular-nums mb-2 drop-shadow-lg">{displayTime}</div>
                <div className="text-sm text-blue-100 font-semibold flex items-center justify-end gap-2">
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
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-xl transition-all transform hover:-translate-y-1">
            <div className="flex justify-between items-center mb-2">
              <div className="bg-blue-100 p-3 rounded-xl"><Users className="w-7 h-7 text-blue-500" /></div>
              <span className="text-4xl font-bold text-blue-600">
                {loading ? <Loader2 className="w-8 h-8 animate-spin text-blue-400" /> : stats.totalSiswa}
              </span>
            </div>
            <p className="text-gray-600 font-medium">Total Siswa</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500 hover:shadow-xl transition-all transform hover:-translate-y-1">
            <div className="flex justify-between items-center mb-2">
              <div className="bg-purple-100 p-3 rounded-xl"><BookOpen className="w-7 h-7 text-purple-500" /></div>
              <span className="text-4xl font-bold text-purple-600">
                {loading ? <Loader2 className="w-8 h-8 animate-spin text-purple-400" /> : stats.totalJadwal}
              </span>
            </div>
            <p className="text-gray-600 font-medium">Jadwal Mengajar</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500 hover:shadow-xl transition-all transform hover:-translate-y-1">
            <div className="flex justify-between items-center mb-2">
              <div className="bg-green-100 p-3 rounded-xl"><ClipboardCheck className="w-7 h-7 text-green-500" /></div>
              <span className="text-4xl font-bold text-green-600">
                {loading ? <Loader2 className="w-8 h-8 animate-spin text-green-400" /> : stats.absenHariIni}
              </span>
            </div>
            <p className="text-gray-600 font-medium">Absen Hari Ini</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500 hover:shadow-xl transition-all transform hover:-translate-y-1">
            <div className="flex justify-between items-center mb-2">
              <div className="bg-orange-100 p-3 rounded-xl"><BarChart2 className="w-7 h-7 text-orange-500" /></div>
              <span className="text-4xl font-bold text-orange-600">
                {loading ? <Loader2 className="w-8 h-8 animate-spin text-orange-400" /> : stats.nilaiDiinput}
              </span>
            </div>
            <p className="text-gray-600 font-medium">Nilai Diinput</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-500" /> Aksi Cepat
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: "/dashboard/guru/absen", bg: "bg-blue-500", border: "hover:border-blue-400", icon: <ClipboardList className="w-7 h-7 text-white" />, title: "Input Absensi", desc: "Catat kehadiran siswa" },
              { href: "/dashboard/guru/nilai", bg: "bg-green-500", border: "hover:border-green-400", icon: <BarChart2 className="w-7 h-7 text-white" />, title: "Input Nilai", desc: "Beri penilaian siswa" },
              { href: "/dashboard/guru/jadwal", bg: "bg-purple-500", border: "hover:border-purple-400", icon: <Calendar className="w-7 h-7 text-white" />, title: "Lihat Jadwal", desc: "Cek jadwal mengajar" },
              { href: "/dashboard/guru/siswa", bg: "bg-orange-500", border: "hover:border-orange-400", icon: <User className="w-7 h-7 text-white" />, title: "Data Siswa", desc: "Kelola data siswa" },
              { href: "/dashboard/guru/rekapan-siswa", bg: "bg-indigo-500", border: "hover:border-indigo-400", icon: <FileText className="w-7 h-7 text-white" />, title: "Rekapan Siswa", desc: "Lihat detail per siswa" },
            ].map((item, i) => (
              <a key={i} href={item.href} className={`group bg-gray-50 hover:bg-white rounded-xl p-6 border-2 border-gray-200 ${item.border} hover:shadow-lg transition-all`}>
                <div className={`${item.bg} w-14 h-14 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>{item.icon}</div>
                <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </a>
            ))}
          </div>
        </div>

        {/* Jadwal & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-500" /> Jadwal Hari Ini
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {loading ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-400" /><span>Loading...</span>
                </div>
              ) : jadwalHariIni.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl flex flex-col items-center gap-3">
                  <CalendarOff className="w-12 h-12 text-gray-300" />
                  <p className="text-gray-600 font-medium">Tidak ada jadwal hari ini</p>
                </div>
              ) : (
                jadwalHariIni.map((s, i) => (
                  <div key={i} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border-l-4 border-blue-500 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800 text-lg">{s.mapel}</h3>
                        <p className="text-sm text-gray-600">Kelas {s.kelas} {s.jurusan}</p>
                      </div>
                      <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-semibold">{s.ruangan || "-"}</span>
                    </div>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-blue-400" /> {s.jamMulai} - {s.jamSelesai}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Bell className="w-6 h-6 text-orange-500" /> Aktivitas Terbaru
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {loading ? (
                <div className="text-center py-12 text-gray-500 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-400" /><span>Loading...</span>
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl flex flex-col items-center gap-3">
                  <FileText className="w-12 h-12 text-gray-300" />
                  <p className="text-gray-600 font-medium">Belum ada aktivitas</p>
                </div>
              ) : (
                recentActivity.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="mt-0.5 p-2 bg-white rounded-lg shadow-sm">{getActivityIcon(a.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 font-semibold text-sm">{a.action}</p>
                      <p className="text-gray-600 text-xs truncate">{a.detail}</p>
                      <p className="text-gray-400 text-xs mt-1">{a.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-md p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 p-3 rounded-xl"><Lightbulb className="w-7 h-7 text-white" /></div>
            <div>
              <h3 className="text-xl font-bold mb-2">Tips Hari Ini</h3>
              <p className="text-green-50">Guru yang hebat bukan hanya mengajar, tetapi juga menginspirasi. Setiap kata positif dapat mengubah masa depan siswa!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}