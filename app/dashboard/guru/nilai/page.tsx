"use client";

import React, { useState } from "react";
import { useNilaiLogic } from "./useNilaiLogic";

export default function InputNilai() {
  const [selectedTipeNilai, setSelectedTipeNilai] = useState("");
  
  const {
    status,
    siswaList,
    filteredSiswaList,
    loading,
    selectedKelas,
    setSelectedKelas,
    selectedJurusan,
    setSelectedJurusan,
    selectedMapel,
    setSelectedMapel,
    searchNama,
    setSearchNama,
    jurusanList,
    kelasList,
    filteredKelasList,
    nilaiData,
    saving,
    showSuccess,
    successMessage,
    showError,
    errorMessage,
    fetchSiswa,
    handleNilaiChange,
    calculateRataRata,
    handleSubmit,
    handleReset,
    handleLogout,
  } = useNilaiLogic();

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="text-xl font-semibold text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Success Notification */}
      {showSuccess && (
        <>
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 animate-fadeIn" />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <div className="bg-green-500 text-white px-8 py-6 rounded-2xl shadow-2xl flex items-center gap-4 max-w-md w-full animate-scaleIn pointer-events-auto">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20 animate-bounce">
                  <span className="text-4xl">✅</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-xl font-bold mb-1">Berhasil!</p>
                <p className="text-sm opacity-90">{successMessage}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Error Notification */}
      {showError && (
        <>
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 animate-fadeIn" />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
            <div className="bg-red-500 text-white px-8 py-6 rounded-2xl shadow-2xl flex items-center gap-4 max-w-md w-full animate-scaleIn pointer-events-auto">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/20 animate-bounce">
                  <span className="text-4xl">❌</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-xl font-bold mb-1">Error!</p>
                <p className="text-sm opacity-90">{errorMessage}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => window.history.back()} className="text-white hover:text-blue-200 transition-colors flex items-center gap-2">
                <span className="text-xl">←</span>
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-8 w-px bg-blue-400"></div>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span>📊</span>Input Nilai Siswa
                </h1>
                <p className="text-sm text-blue-200 mt-1">Masukkan nilai UTS, UAS, dan Tugas siswa</p>
              </div>
            </div>
            <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors">
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>🔍</span> Filter Siswa
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
              <select
                value={selectedJurusan}
                onChange={(e) => setSelectedJurusan(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium"
              >
                <option value="">Pilih Jurusan</option>
                {jurusanList.map((jurusan) => (
                  <option key={jurusan.id} value={jurusan.kode}>
                    {jurusan.nama} ({jurusan.kode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kelas</label>
              <select
                value={selectedKelas}
                onChange={(e) => setSelectedKelas(e.target.value)}
                disabled={!selectedJurusan}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Pilih Kelas</option>
                {filteredKelasList.map((kelas) => (
                  <option key={kelas.id} value={kelas.nama}>
                    {kelas.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mata Pelajaran *</label>
              <input
                type="text"
                value={selectedMapel}
                onChange={(e) => setSelectedMapel(e.target.value)}
                placeholder="Contoh: Matematika"
                style={{ color: '#111827', backgroundColor: '#FFFFFF' }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Nilai *</label>
              <select
                value={selectedTipeNilai}
                onChange={(e) => setSelectedTipeNilai(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium"
              >
                <option value="">Pilih Tipe</option>
                <option value="UTS">📝 UTS</option>
                <option value="UAS">📝 UAS</option>
                <option value="HARIAN">📋 Harian</option>
                <option value="TUGAS">📚 Tugas</option>
                <option value="PRAKTIK">🔧 Praktik</option>
                <option value="UJIAN">📄 Ujian</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cari Nama Siswa</label>
              <input
                type="text"
                value={searchNama}
                onChange={(e) => setSearchNama(e.target.value)}
                placeholder="Ketik nama siswa..."
                style={{ color: '#111827', backgroundColor: '#FFFFFF' }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors font-medium"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchSiswa}
                disabled={loading || !selectedKelas || !selectedJurusan}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold transition-colors shadow-md"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> Loading...
                  </span>
                ) : (
                  "Tampilkan Siswa"
                )}
              </button>
            </div>
          </div>

          {siswaList.length > 0 && (
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium">
                📊 Total: {siswaList.length} siswa
              </div>
              {selectedKelas && (
                <div className="bg-indigo-100 text-indigo-800 px-4 py-2 rounded-lg font-medium">
                  🏫 Kelas {selectedKelas}
                </div>
              )}
              {selectedMapel && (
                <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-medium">
                  📚 {selectedMapel} {selectedTipeNilai && `(${selectedTipeNilai})`}
                </div>
              )}
              {searchNama && (
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium">
                  🔎 Hasil: {filteredSiswaList.length} siswa
                </div>
              )}
            </div>
          )}
        </div>

        {/* Table Section */}
        {filteredSiswaList.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>👥</span> Daftar Siswa - {selectedKelas}
                {searchNama && (
                  <span className="ml-2 bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                    "{searchNama}"
                  </span>
                )}
              </h3>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">No</th>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">NISN</th>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Nama Lengkap</th>
                      <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">Kelas</th>
                      <th className="px-4 py-3 text-center text-sm font-bold text-gray-700">
                        Nilai {selectedTipeNilai || ""}
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-bold text-gray-700">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredSiswaList.map((siswa, index) => (
                      <tr key={siswa.id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-4 text-sm text-gray-600 font-medium">{index + 1}</td>
                        <td className="px-4 py-4 text-sm text-gray-800 font-mono">{siswa.nisn}</td>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-900">{siswa.nama}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                            {siswa.kelas} {siswa.jurusan}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={nilaiData[siswa.id]?.nilai || ""}
                            onChange={(e) => handleNilaiChange(siswa.id, "nilai", e.target.value)}
                            placeholder="0-100"
                            className="w-24 px-3 py-2 border-2 border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-lg text-gray-900"
                          />
                        </td>
                        <td className="px-4 py-4 text-center">
                          {nilaiData[siswa.id]?.nilai && (
                            <span className={`px-4 py-2 rounded-lg font-bold text-sm ${
                              parseInt(nilaiData[siswa.id]?.nilai) >= 90 ? "bg-green-100 text-green-800" :
                              parseInt(nilaiData[siswa.id]?.nilai) >= 80 ? "bg-blue-100 text-blue-800" :
                              parseInt(nilaiData[siswa.id]?.nilai) >= 70 ? "bg-yellow-100 text-yellow-800" :
                              parseInt(nilaiData[siswa.id]?.nilai) >= 60 ? "bg-orange-100 text-orange-800" :
                              "bg-red-100 text-red-800"
                            }`}>
                              {parseInt(nilaiData[siswa.id]?.nilai) >= 90 ? "A" :
                               parseInt(nilaiData[siswa.id]?.nilai) >= 80 ? "B" :
                               parseInt(nilaiData[siswa.id]?.nilai) >= 70 ? "C" :
                               parseInt(nilaiData[siswa.id]?.nilai) >= 60 ? "D" : "E"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-semibold transition-colors"
                >
                  🔄 Reset
                </button>
                <button
                  onClick={() => handleSubmit(selectedTipeNilai)}
                  disabled={saving || !selectedMapel || !selectedTipeNilai}
                  className="flex-1 px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-bold hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 transition-all shadow-lg"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⏳</span> Menyimpan...
                    </span>
                  ) : (
                    `💾 Simpan Nilai ${selectedTipeNilai || ""}`
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {siswaList.length === 0 && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Data Siswa</h3>
            <p className="text-gray-600">Pilih kelas dan jurusan, lalu klik "Tampilkan Siswa" untuk memulai input nilai</p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from {
            transform: scale(0.8);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
      `}</style>
    </div>
  );
}