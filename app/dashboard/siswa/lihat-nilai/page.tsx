"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Nilai {
  id: string;
  pelajaran: string;
  nilai: number;
}

export default function NilaiSiswa() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [nilaiList, setNilaiList] = useState<Nilai[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
    if (session?.user?.role !== "SISWA") {
      router.push("/dashboard/guru");
    }
  }, [session, status, router]);

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);

    try {
      const res = await fetch("/api/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.valid) {
        setIsVerified(true);
        fetchNilai();
      } else {
        alert("Password salah!");
        setPassword("");
      }
    } catch (error) {
      console.error("Error verifying password:", error);
      alert("Terjadi kesalahan");
    }
    setVerifying(false);
  };

  const fetchNilai = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/nilai?userId=${session?.user?.id}`);
      const data = await res.json();
      setNilaiList(data);
    } catch (error) {
      console.error("Error fetching nilai:", error);
    }
    setLoading(false);
  };

  const calculateAverage = () => {
    if (nilaiList.length === 0) return 0;
    const total = nilaiList.reduce((sum, n) => sum + n.nilai, 0);
    return (total / nilaiList.length).toFixed(2);
  };

  const groupByMataPelajaran = () => {
    const grouped: { [key: string]: Nilai[] } = {};
    nilaiList.forEach((n) => {
      const matpel = n.pelajaran.split(" (")[0]; // Ambil nama pelajaran tanpa tipe
      if (!grouped[matpel]) {
        grouped[matpel] = [];
      }
      grouped[matpel].push(n);
    });
    return grouped;
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push("/dashboard/siswa")}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Kembali
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Nilai Saya</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isVerified ? (
          /* Form Verifikasi Password */
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Verifikasi Password
              </h3>
              <p className="text-gray-600 mt-2">
                Masukkan password Anda untuk melihat nilai
              </p>
            </div>

            <form onSubmit={handleVerifyPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 pr-12"
                    placeholder="Masukkan password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={verifying}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
              >
                {verifying ? "Memverifikasi..." : "Verifikasi"}
              </button>
            </form>
          </div>
        ) : loading ? (
          <div className="text-center py-12">
            <div className="text-xl">Loading nilai...</div>
          </div>
        ) : (
          /* Tampilan Nilai */
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Total Nilai</div>
                  <div className="text-3xl font-bold text-gray-900">
                    {nilaiList.length}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Rata-rata</div>
                  <div className="text-3xl font-bold text-blue-600">
                    {calculateAverage()}
                  </div>
                </div>
              </div>
            </div>

            {/* Daftar Nilai per Mata Pelajaran */}
            {nilaiList.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
                Belum ada nilai yang diinput
              </div>
            ) : (
              Object.entries(groupByMataPelajaran()).map(([matpel, nilai]) => (
                <div key={matpel} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    {matpel}
                  </h3>
                  <div className="space-y-3">
                    {nilai.map((n) => (
                      <div
                        key={n.id}
                        className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                      >
                        <span className="text-gray-700">{n.pelajaran}</span>
                        <span className="text-2xl font-bold text-blue-600">
                          {n.nilai}
                        </span>
                      </div>
                    ))}
                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">
                          Rata-rata {matpel}
                        </span>
                        <span className="text-xl font-bold text-green-600">
                          {(
                            nilai.reduce((sum, n) => sum + n.nilai, 0) /
                            nilai.length
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}