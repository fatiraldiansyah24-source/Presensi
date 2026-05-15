"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Nilai {
  id: string;
  pelajaran: string;
  nilai: number;
  tipe: string;
  createdAt: string;
}

export default function NilaiSiswa() {
  const { data: session } = useSession();

  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [shakeError, setShakeError] = useState(false);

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

  const [nilaiList, setNilaiList] = useState<Nilai[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVerified && session?.user?.id) {
      fetchNilai();
    }
  }, [isVerified, session]);

  const fetchNilai = async () => {
    if (!session?.user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/nilai/siswa/${session.user.id}`);
      if (res.ok) {
        const response = await res.json();
        // API returns { data: [...], stats: {...} }
        setNilaiList(Array.isArray(response) ? response : (response.data || []));
      }
    } catch (err) {
      console.error("Error fetching nilai:", err);
      setNilaiList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPassword = async () => {
    if (!session?.user?.id) {
      setError("Session tidak valid. Silakan login ulang.");
      return;
    }

    setVerifying(true);
    setError("");

    try {
      const res = await fetch("/api/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: session.user.id, password }),
      });

      if (res.ok) {
        setIsVerified(true);
        setPassword("");
        setShowPassword(false);
      } else {
        setError("Password salah! Silakan coba lagi.");
        setShakeError(true);
        setTimeout(() => setShakeError(false), 500);
        setPassword("");
      }
    } catch (err) {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setVerifying(false);
    }
  };


  const handleChangePassword = async () => {
    setChangeError("");

    if (!oldPassword) { setChangeError("Masukkan password lama dulu!"); return; }
    if (!newPassword) { setChangeError("Masukkan password baru!"); return; }
    if (newPassword.length < 3) { setChangeError("Password baru min. 3 karakter!"); return; }
    if (newPassword !== confirmPassword) { setChangeError("Password baru & konfirmasi tidak cocok!"); return; }
    if (oldPassword === newPassword) { setChangeError("Password baru harus berbeda dari password lama!"); return; }

    if (!session?.user?.id) {
      setChangeError("Session tidak valid. Silakan login ulang.");
      return;
    }

    setChangingPassword(true);

    try {
      const res = await fetch(`/api/siswa/${session.user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (res.ok) {
        setChangeSuccess(true);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowOldPass(false);
        setShowNewPass(false);
        setShowConfirmPass(false);
        setTimeout(() => {
          setChangeSuccess(false);
          setShowChangePassword(false);
        }, 2500);
      } else {
        const data = await res.json();
        setChangeError(data.error || "Gagal mengubah password!");
      }
    } catch {
      setChangeError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setChangingPassword(false);
    }
  };


  const calculateAverage = () => {
    if (!Array.isArray(nilaiList) || nilaiList.length === 0) return 0;
    const total = nilaiList.reduce((sum, n) => sum + n.nilai, 0);
    return (total / nilaiList.length).toFixed(1);
  };

  const groupByMataPelajaran = () => {
    const grouped: { [key: string]: Nilai[] } = {};
    if (!Array.isArray(nilaiList)) return grouped;
    nilaiList.forEach((n) => {
      if (!grouped[n.pelajaran]) grouped[n.pelajaran] = [];
      grouped[n.pelajaran].push(n);
    });
    return grouped;
  };

  const getGradeColor = (nilai: number) => {
    if (nilai >= 90) return "text-green-600 bg-green-50";
    if (nilai >= 80) return "text-blue-600 bg-blue-50";
    if (nilai >= 70) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getGradeLabel = (nilai: number) => {
    if (nilai >= 90) return "A";
    if (nilai >= 80) return "B";
    if (nilai >= 70) return "C";
    if (nilai >= 60) return "D";
    return "E";
  };

  const getHighestScore = () => Math.max(...nilaiList.map((n) => n.nilai));
  const getLowestScore = () => Math.min(...nilaiList.map((n) => n.nilai));

  
  const EyeIcon = ({ visible, onClick }: { visible: boolean; onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors focus:outline-none"
    >
      {visible ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
      )}
    </button>
  );


  if (!isVerified) {
    return (
      <>
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); }
            20%, 40%, 60%, 80% { transform: translateX(8px); }
          }
          .shake { animation: shake 0.4s ease-in-out; }
          @keyframes scaleIn {
            from { opacity: 0; transform: scale(0.92); }
            to { opacity: 1; transform: scale(1); }
          }
          .scale-in { animation: scaleIn 0.4s ease-out; }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
          }
          .float { animation: float 3s ease-in-out infinite; }
        `}</style>

        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">📊 Nilai Saya</h1>
                  <p className="text-blue-100">Lihat semua nilai dari guru</p>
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

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className={`w-full max-w-md ${shakeError ? "shake" : "scale-in"}`}>
                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 px-8 py-10 text-center">
                    <div className="float bg-white w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                      <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-1">Verifikasi Akses</h2>
                    <p className="text-blue-100 text-sm">Masukkan password untuk melihat nilai Anda</p>
                  </div>

                  <div className="p-8 space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => { setPassword(e.target.value); setError(""); }}
                          onKeyDown={(e) => { if (e.key === "Enter" && password && !verifying) handleVerifyPassword(); }}
                          placeholder="Masukkan password"
                          autoFocus
                          style={{ color: '#111827', backgroundColor: error ? '#FEF2F2' : '#FFFFFF' }}
                          className={`w-full pl-4 pr-12 py-4 border-2 rounded-xl text-lg transition-all outline-none
                            ${error ? "border-red-400 focus:ring-4 focus:ring-red-200" : "border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"}
                          `}
                        />
                        <EyeIcon visible={showPassword} onClick={() => setShowPassword(!showPassword)} />
                      </div>
                      {error && (
                        <div className="mt-2 flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium">{error}</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={handleVerifyPassword}
                      disabled={verifying || !password}
                      className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-lg
                        hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 active:scale-95
                        shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                    >
                      {verifying ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Memverifikasi...
                        </span>
                      ) : "Verifikasi Sekarang"}
                    </button>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="text-sm text-blue-800 font-semibold">💡 Info</p>
                        <p className="text-xs text-blue-700 mt-0.5">
                          Password default Anda adalah <code className="bg-blue-200 px-1.5 py-0.5 rounded font-mono font-bold">NISN Anda</code>. Hubungi guru jika lupa.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .slide-up { animation: slideUp 0.5s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in { animation: fadeIn 0.25s ease-out; }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.93); }
          to { opacity: 1; transform: scale(1); }
        }
        .modal-in { animation: modalIn 0.3s ease-out; }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-4xl font-bold text-white mb-1 flex items-center gap-3">📊 Nilai Saya</h1>
                <p className="text-blue-100">Lihat semua nilai dari guru</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="flex items-center gap-2 bg-white/15 border border-white/30 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-white/25 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  🔑 Ganti Password
                </button>
                <button
                  onClick={() => (window.location.href = "/dashboard/siswa")}
                  className="bg-white text-blue-600 px-5 py-2.5 rounded-xl font-semibold hover:bg-blue-50 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  ← Kembali
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="space-y-6 slide-up">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-5 text-white hover:shadow-xl transition-shadow">
                <div className="text-xs font-semibold opacity-80 mb-1">Total Nilai</div>
                <div className="text-4xl font-bold">{nilaiList.length}</div>
                <div className="text-xs opacity-70 mt-1">Nilai terinput</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-5 text-white hover:shadow-xl transition-shadow">
                <div className="text-xs font-semibold opacity-80 mb-1">Rata-rata</div>
                <div className="text-4xl font-bold">{nilaiList.length > 0 ? calculateAverage() : '-'}</div>
                <div className="text-xs opacity-70 mt-1">{nilaiList.length > 0 ? `Grade ${getGradeLabel(Number(calculateAverage()))}` : 'Belum ada data'}</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg p-5 text-white hover:shadow-xl transition-shadow">
                <div className="text-xs font-semibold opacity-80 mb-1">Tertinggi</div>
                <div className="text-4xl font-bold">{nilaiList.length > 0 ? getHighestScore() : '-'}</div>
                <div className="text-xs opacity-70 mt-1">Prestasi terbaik</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg p-5 text-white hover:shadow-xl transition-shadow">
                <div className="text-xs font-semibold opacity-80 mb-1">Terendah</div>
                <div className="text-4xl font-bold">{nilaiList.length > 0 ? getLowestScore() : '-'}</div>
                <div className="text-xs opacity-70 mt-1">Perlu ditingkatkan</div>
              </div>
            </div>

            {/* Nilai Per Mapel */}
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Memuat data nilai...</p>
              </div>
            ) : nilaiList.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Nilai</h3>
                <p className="text-gray-500">Nilai dari guru akan muncul di sini</p>
              </div>
            ) : (
              Object.entries(groupByMataPelajaran()).map(([matpel, nilaiItems]) => {
                const avgNilai = (nilaiItems.reduce((sum, n) => sum + n.nilai, 0) / nilaiItems.length).toFixed(1);
                return (
                  <div key={matpel} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-blue-100 flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">📚 {matpel}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">Rata-rata</div>
                        <div className="text-3xl font-bold text-blue-600">{avgNilai}</div>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold mt-1 ${getGradeColor(Number(avgNilai))}`}>
                          Grade {getGradeLabel(Number(avgNilai))}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      {nilaiItems.map((nilai) => (
                        <div key={nilai.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all">
                          <div className="flex items-center gap-3">
                            <div className={`w-2.5 h-2.5 rounded-full ${nilai.tipe === "UJIAN" ? "bg-red-500" : "bg-blue-500"}`} />
                            <div>
                              <div className="font-bold text-gray-800">{nilai.tipe === "UJIAN" ? "📝 Ujian" : "📖 Harian"}</div>
                              <div className="text-xs text-gray-500">{new Date(nilai.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-lg font-bold text-sm ${getGradeColor(nilai.nilai)}`}>
                              {getGradeLabel(nilai.nilai)}
                            </span>
                            <span className="text-3xl font-bold text-blue-600">{nilai.nilai}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}

            {/* Bottom Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">🎯 Semangat Belajar!</h3>
                <p className="text-blue-100 text-sm mt-1">Terus tingkatkan prestasi dan raih cita-citamu</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="bg-white/15 border border-white/30 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-white/25 transition-all"
                >
                  🔑 Ganti Password
                </button>
                <button
                  onClick={() => setIsVerified(false)}
                  className="bg-white text-blue-600 px-5 py-2.5 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-md"
                >
                  🔒 Kunci Nilai
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ganti Password */}
      {showChangePassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 fade-in">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => {
              if (!changingPassword) {
                setShowChangePassword(false);
                setChangeError("");
                setChangeSuccess(false);
                setOldPassword("");
                setNewPassword("");
                setConfirmPassword("");
              }
            }}
          />

          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden modal-in">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">🔑 Ganti Password</h2>
                <p className="text-blue-100 text-sm">Perbarui keamanan akun Anda</p>
              </div>
              <button
                onClick={() => { setShowChangePassword(false); setChangeError(""); setChangeSuccess(false); setOldPassword(""); setNewPassword(""); setConfirmPassword(""); }}
                disabled={changingPassword}
                className="text-white/70 hover:text-white transition-colors disabled:opacity-40"
              >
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
                <p className="text-gray-600 text-sm">Password Anda telah berhasil diperbarui.</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {changeError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2.5 fade-in">
                    <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm font-medium">{changeError}</span>
                  </div>
                )}

                {/* Password Lama */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Password Lama</label>
                  <div className="relative">
                    <input
                      type={showOldPass ? "text" : "password"}
                      value={oldPassword}
                      onChange={(e) => { setOldPassword(e.target.value); setChangeError(""); }}
                      placeholder="Masukkan password lama"
                      style={{ color: '#111827', backgroundColor: '#FFFFFF' }}
                      className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                    <EyeIcon visible={showOldPass} onClick={() => setShowOldPass(!showOldPass)} />
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200" />

                {/* Password Baru */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Password Baru</label>
                  <div className="relative">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setChangeError(""); }}
                      placeholder="Masukkan password baru"
                      style={{ color: '#111827', backgroundColor: '#FFFFFF' }}
                      className="w-full pl-4 pr-12 py-3 border-2 border-gray-200 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                    <EyeIcon visible={showNewPass} onClick={() => setShowNewPass(!showNewPass)} />
                  </div>
                </div>

                {/* Konfirmasi Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Konfirmasi Password Baru</label>
                  <div className="relative">
                    <input
                      type={showConfirmPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setChangeError(""); }}
                      placeholder="Ulang password baru"
                      style={{ color: '#111827', backgroundColor: '#FFFFFF' }}
                      className={`w-full pl-4 pr-12 py-3 border-2 rounded-xl outline-none transition-all
                        ${confirmPassword && newPassword && confirmPassword !== newPassword
                          ? "border-red-300 focus:ring-4 focus:ring-red-100"
                          : confirmPassword && newPassword && confirmPassword === newPassword
                            ? "border-green-400 focus:ring-4 focus:ring-green-100"
                            : "border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        }
                      `}
                    />
                    <EyeIcon visible={showConfirmPass} onClick={() => setShowConfirmPass(!showConfirmPass)} />
                  </div>
                  {confirmPassword && newPassword && (
                    <p className={`text-xs mt-1.5 font-semibold flex items-center gap-1 ${confirmPassword === newPassword ? "text-green-600" : "text-red-500"}`}>
                      {confirmPassword === newPassword ? "✅ Password cocok" : "❌ Password tidak cocok"}
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2.5 flex items-start gap-2">
                  <svg className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <p className="text-xs text-blue-700">Password baru harus minimal <strong>3 karakter</strong>.</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleChangePassword}
                    disabled={changingPassword || !oldPassword || !newPassword || !confirmPassword}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold
                      hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 active:scale-95
                      shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    {changingPassword ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Menyimpan...
                      </span>
                    ) : "Simpan Password Baru"}
                  </button>
                  <button
                    onClick={() => { setShowChangePassword(false); setChangeError(""); setOldPassword(""); setNewPassword(""); setConfirmPassword(""); }}
                    disabled={changingPassword}
                    className="px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all disabled:opacity-50"
                  >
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