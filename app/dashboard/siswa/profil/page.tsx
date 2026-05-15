"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface StudentData {
  id: string;
  nisn: string;
  nama: string;
  kelas: string;
  jurusan: string;
  jenisKelamin: "L" | "P";
}

interface Stats {
  rataRataNilai: number;
  persenKehadiran: number;
  totalAbsen: number;
  totalNilai: number;
}

interface Activity {
  id: string;
  type: "nilai" | "absen";
  detail: string;
  date: string;
  icon: string;
}

export default function ProfilSiswa() {
  const { data: session } = useSession();

  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [stats, setStats] = useState<Stats>({
    rataRataNilai: 0,
    persenKehadiran: 0,
    totalAbsen: 0,
    totalNilai: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [editedNama, setEditedNama] = useState("");
  const [saving, setSaving] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);
  const [editError, setEditError] = useState("");

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [changeError, setChangeError] = useState("");
  const [changeSuccess, setChangeSuccess] = useState(false);

  useEffect(() => {
    if (session?.user?.id) {
      fetchProfileData();
    }
  }, [session]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchStudentData(), fetchStats(), fetchActivities()]);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentData = async () => {
    try {
      const res = await fetch(`/api/siswa/${session?.user?.id}`);
      if (res.ok) {
        const data = await res.json();
        setStudentData(data);
        setEditedNama(data.nama);
      }
    } catch (error) {
      console.error("Error fetching student data:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const [absenRes, nilaiRes] = await Promise.all([
        fetch(`/api/absen/siswa/${session?.user?.id}`),
        fetch(`/api/nilai/siswa/${session?.user?.id}`),
      ]);

      let rataRata = 0;
      let persenHadir = 0;
      let totalAbsen = 0;
      let totalNilai = 0;

      if (absenRes.ok) {
        const absenData = await absenRes.json();
        totalAbsen = Array.isArray(absenData) ? absenData.length : 0;
        const hadir = Array.isArray(absenData)
          ? absenData.filter((a: any) => a.status === "Hadir").length
          : 0;
        persenHadir = totalAbsen > 0 ? Math.round((hadir / totalAbsen) * 100) : 0;
      }

      if (nilaiRes.ok) {
        const nilaiData = await nilaiRes.json();
        const nilaiArray = Array.isArray(nilaiData) ? nilaiData : [];
        totalNilai = nilaiArray.length;
        if (totalNilai > 0) {
          const total = nilaiArray.reduce((sum: number, n: any) => sum + (n.nilai || 0), 0);
          rataRata = Math.round(total / totalNilai);
        }
      }

      setStats({ rataRataNilai: rataRata, persenKehadiran: persenHadir, totalAbsen, totalNilai });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchActivities = async () => {
    try {
      const activities: Activity[] = [];

      const [nilaiRes, absenRes] = await Promise.all([
        fetch(`/api/nilai/siswa/${session?.user?.id}?limit=3`),
        fetch(`/api/absen/siswa/${session?.user?.id}?limit=3`),
      ]);

      if (nilaiRes.ok) {
        const nilaiData = await nilaiRes.json();
        if (Array.isArray(nilaiData)) {
          nilaiData.forEach((n: any) => {
            activities.push({
              id: n.id,
              type: "nilai",
              detail: `Nilai ${n.pelajaran}: ${n.nilai}`,
              date: new Date(n.createdAt).toLocaleDateString("id-ID"),
              icon: "📊",
            });
          });
        }
      }

      if (absenRes.ok) {
        const absenData = await absenRes.json();
        if (Array.isArray(absenData)) {
          absenData.forEach((a: any) => {
            activities.push({
              id: a.id,
              type: "absen",
              detail: `Absen: ${a.status}`,
              date: new Date(a.tanggal).toLocaleDateString("id-ID"),
              icon: a.status === "Hadir" ? "✅" : a.status === "Sakit" ? "🤒" : "📝",
            });
          });
        }
      }

      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setActivities(activities.slice(0, 5));
    } catch (error) {
      console.error("Error fetching activities:", error);
    }
  };

  const handleSaveProfile = async () => {
    if (!editedNama.trim()) {
      setEditError("Nama tidak boleh kosong!");
      return;
    }

    setSaving(true);
    setEditError("");

    try {
      const res = await fetch(`/api/siswa/${session?.user?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nisn: studentData?.nisn,
          nama: editedNama,
          jenisKelamin: studentData?.jenisKelamin,
          kelas: studentData?.kelas,
          jurusan: studentData?.jurusan,
        }),
      });

      if (res.ok) {
        setEditSuccess(true);
        setIsEditing(false);
        await fetchStudentData();
        setTimeout(() => setEditSuccess(false), 3000);
      } else {
        const data = await res.json();
        setEditError(data.error || "Gagal menyimpan perubahan!");
      }
    } catch (error) {
      setEditError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setChangeError("");

    if (!oldPassword) { setChangeError("Masukkan password lama!"); return; }
    if (!newPassword) { setChangeError("Masukkan password baru!"); return; }
    if (newPassword.length < 3) { setChangeError("Password baru min. 3 karakter!"); return; }
    if (newPassword !== confirmPassword) { setChangeError("Password baru & konfirmasi tidak cocok!"); return; }
    if (oldPassword === newPassword) { setChangeError("Password baru harus berbeda!"); return; }

    setChangingPassword(true);

    try {
      const res = await fetch(`/api/siswa/${session?.user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (res.ok) {
        setChangeSuccess(true);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setChangeSuccess(false);
          setShowChangePassword(false);
        }, 2500);
      } else {
        const data = await res.json();
        setChangeError(data.error || "Gagal mengubah password!");
      }
    } catch (err) {
      setChangeError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setChangingPassword(false);
    }
  };

  const EyeIcon = ({ visible, onClick }: { visible: boolean; onClick: () => void }) => (
    <button type="button" onClick={onClick} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors">
      {visible ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
      )}
    </button>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">⏳</div>
          <p className="text-gray-600 font-medium">Memuat profil...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .slide-up { animation: slideUp 0.5s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.93); }
          to { opacity: 1; transform: scale(1); }
        }
        .modal-in { animation: modalIn 0.3s ease-out; }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Success Toast */}
        {editSuccess && (
          <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 fade-in">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold">Berhasil!</p>
              <p className="text-sm">Profil berhasil diperbarui</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                  👤 Profil Saya
                </h1>
                <p className="text-blue-100">Kelola informasi akun Anda</p>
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 slide-up">
            {/* Left Column - Profile Card */}
            <div className="lg:col-span-1 space-y-6">
              {/* Avatar & Basic Info */}
              <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-5xl font-bold mx-auto mb-4 shadow-xl">
                  {studentData?.nama.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{studentData?.nama}</h2>
                <p className="text-gray-500 text-sm mb-1">NISN: {studentData?.nisn}</p>
                <div className="inline-block bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-sm font-semibold mt-2">
                  {studentData?.kelas} {studentData?.jurusan}
                </div>
              </div>

              {/* Stats */}
              <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  📊 Statistik
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Rata-rata Nilai</span>
                    <span className="text-2xl font-bold text-green-600">{stats.rataRataNilai}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Kehadiran</span>
                    <span className="text-2xl font-bold text-blue-600">{stats.persenKehadiran}%</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Total Absen</span>
                    <span className="text-2xl font-bold text-purple-600">{stats.totalAbsen}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Total Nilai</span>
                    <span className="text-2xl font-bold text-orange-600">{stats.totalNilai}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">⚡ Aksi Cepat</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowChangePassword(true)}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors text-left"
                  >
                    <span className="text-2xl">🔑</span>
                    <span className="font-semibold text-gray-800">Ganti Password</span>
                  </button>
                  <a
                    href="/dashboard/siswa/nilai"
                    className="w-full flex items-center gap-3 px-4 py-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
                  >
                    <span className="text-2xl">📊</span>
                    <span className="font-semibold text-gray-800">Lihat Nilai</span>
                  </a>
                  <a
                    href="/dashboard/siswa/absen"
                    className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors"
                  >
                    <span className="text-2xl">📋</span>
                    <span className="font-semibold text-gray-800">Riwayat Absensi</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Edit Profile */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    📝 Informasi Pribadi
                  </h3>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </button>
                  )}
                </div>

                {editError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2 fade-in">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    {editError}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">NISN</label>
                    <input
                      type="text"
                      value={studentData?.nisn}
                      disabled
                      className="w-full px-4 py-3 bg-gray-100 border-2 border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">NISN tidak dapat diubah</p>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nama Lengkap</label>
                    <input
                      type="text"
                      value={isEditing ? editedNama : studentData?.nama}
                      onChange={(e) => setEditedNama(e.target.value)}
                      disabled={!isEditing}
                      className={`w-full px-4 py-3 border-2 rounded-xl transition-all text-gray-900
                        ${isEditing ? "bg-white border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" : "bg-gray-50 border-gray-200"}
                      `}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Kelas</label>
                      <input
                        type="text"
                        value={studentData?.kelas}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-700"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Jurusan</label>
                      <input
                        type="text"
                        value={studentData?.jurusan}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Jenis Kelamin</label>
                    <input
                      type="text"
                      value={studentData?.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}
                      disabled
                      className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-700"
                    />
                  </div>

                  {isEditing && (
                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl font-bold hover:from-green-700 hover:to-green-800 transition-all shadow-lg disabled:opacity-50"
                      >
                        {saving ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditedNama(studentData?.nama || "");
                          setEditError("");
                        }}
                        disabled={saving}
                        className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Activity Log */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  🔔 Aktivitas Terakhir
                </h3>
                {activities.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Belum ada aktivitas</p>
                ) : (
                  <div className="space-y-3">
                    {activities.map((activity) => (
                      <div key={activity.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <span className="text-2xl">{activity.icon}</span>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">{activity.detail}</p>
                          <p className="text-xs text-gray-500">{activity.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ganti Password */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => !changingPassword && setShowChangePassword(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden modal-in">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">🔑 Ganti Password</h2>
                <p className="text-blue-100 text-sm">Perbarui keamanan akun</p>
              </div>
              <button onClick={() => setShowChangePassword(false)} disabled={changingPassword} className="text-white/70 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {changeSuccess ? (
              <div className="p-8 text-center fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">Berhasil!</h3>
                <p className="text-gray-600 text-sm">Password berhasil diperbarui</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {changeError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2.5 fade-in text-sm">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    {changeError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Password Lama</label>
                  <div className="relative">
                    <input type={showOldPass ? "text" : "password"} value={oldPassword} onChange={(e) => { setOldPassword(e.target.value); setChangeError(""); }} placeholder="Masukkan password lama" className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-gray-900" />
                    <EyeIcon visible={showOldPass} onClick={() => setShowOldPass(!showOldPass)} />
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200" />

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Password Baru</label>
                  <div className="relative">
                    <input type={showNewPass ? "text" : "password"} value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setChangeError(""); }} placeholder="Masukkan password baru" className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-gray-900" />
                    <EyeIcon visible={showNewPass} onClick={() => setShowNewPass(!showNewPass)} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Konfirmasi Password</label>
                  <div className="relative">
                    <input type={showConfirmPass ? "text" : "password"} value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setChangeError(""); }} placeholder="Ulang password baru" className={`w-full pl-4 pr-12 py-3 border-2 rounded-xl outline-none transition-all text-gray-900 ${confirmPassword && newPassword && confirmPassword !== newPassword ? "border-red-300 bg-red-50" : confirmPassword && newPassword && confirmPassword === newPassword ? "border-green-400 bg-green-50" : "border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"}`} />
                    <EyeIcon visible={showConfirmPass} onClick={() => setShowConfirmPass(!showConfirmPass)} />
                  </div>
                  {confirmPassword && newPassword && (
                    <p className={`text-xs mt-1.5 font-semibold ${confirmPassword === newPassword ? "text-green-600" : "text-red-500"}`}>
                      {confirmPassword === newPassword ? "✅ Password cocok" : "❌ Password tidak cocok"}
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2.5 flex items-start gap-2">
                  <svg className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-xs text-blue-700">Password baru minimal <strong>3 karakter</strong></p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={handleChangePassword} disabled={changingPassword || !oldPassword || !newPassword || !confirmPassword} className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                    {changingPassword ? "Menyimpan..." : "Simpan Password Baru"}
                  </button>
                  <button onClick={() => { setShowChangePassword(false); setChangeError(""); setOldPassword(""); setNewPassword(""); setConfirmPassword(""); }} disabled={changingPassword} className="px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}