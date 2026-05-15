"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useJadwalLogic } from "./useJadwalLogic";

export default function JadwalGuru() {
  const router = useRouter();
  const {
    status,
    jadwalList,
    loading,
    selectedHari,
    setSelectedHari,
    selectedKelas,
    setSelectedKelas,
    selectedJurusan,
    setSelectedJurusan,
    selectedNomor,
    setSelectedNomor,
    showModal,
    setShowModal,
    showDeleteModal,
    jadwalToDelete,
    deletingJadwalId,
    newJadwal,
    setNewJadwal,
    addingJadwal,
    showSuccess,
    successMessage,
    showError,
    errorMessage,
    fetchJadwal,
    handleAddJadwal,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteJadwal,
  } = useJadwalLogic();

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

      {/* Modal Konfirmasi Hapus */}
      {showDeleteModal && jadwalToDelete && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-scaleIn">
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">⚠</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Konfirmasi Hapus</h2>
              <p className="text-gray-600">Apakah Anda yakin ingin menghapus jadwal ini?</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Hari:</span>
                <span className="font-semibold text-gray-800">{jadwalToDelete.hari}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Jam:</span>
                <span className="font-semibold text-gray-800">{jadwalToDelete.jamMulai} - {jadwalToDelete.jamSelesai}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Kelas:</span>
                <span className="font-semibold text-gray-800">{jadwalToDelete.kelas} {jadwalToDelete.jurusan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Mapel:</span>
                <span className="font-semibold text-gray-800">{jadwalToDelete.mapel}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={deletingJadwalId !== null}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={confirmDeleteJadwal}
                disabled={deletingJadwalId !== null}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400 transition-all flex items-center justify-center gap-2"
              >
                {deletingJadwalId ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Menghapus...
                  </>
                ) : (
                  <>
                    <span>🗑</span>
                    Ya, Hapus
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Jadwal */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <span>➕</span> Tambah Jadwal Baru
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hari</label>
                <select
                  value={newJadwal.hari}
                  onChange={(e) => setNewJadwal({ ...newJadwal, hari: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="Senin">Senin</option>
                  <option value="Selasa">Selasa</option>
                  <option value="Rabu">Rabu</option>
                  <option value="Kamis">Kamis</option>
                  <option value="Jumat">Jumat</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jam Mulai</label>
                  <input
                    type="time"
                    value={newJadwal.jamMulai}
                    onChange={(e) => setNewJadwal({ ...newJadwal, jamMulai: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                    style={{ color: '#111827', backgroundColor: '#FFF' }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jam Selesai</label>
                  <input
                    type="time"
                    value={newJadwal.jamSelesai}
                    onChange={(e) => setNewJadwal({ ...newJadwal, jamSelesai: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                    style={{ color: '#111827', backgroundColor: '#FFF' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tingkat</label>
                  <select
                    value={newJadwal.tingkat}
                    onChange={(e) => setNewJadwal({ ...newJadwal, tingkat: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                    style={{ color: '#111827', backgroundColor: '#FFF' }}
                  >
                    <option value="">Pilih Tingkat</option>
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
                  <select
                    value={newJadwal.jurusan}
                    onChange={(e) => setNewJadwal({ ...newJadwal, jurusan: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                    style={{ color: '#111827', backgroundColor: '#FFF' }}
                  >
                    <option value="">Pilih Jurusan</option>
                    <option value="RPL">RPL</option>
                    <option value="TKJ">TKJ</option>
                    <option value="TJKT">TJKT</option>
                    <option value="TKR">TKR</option>
                    <option value="AKL">AKL</option>
                    <option value="OTKP">OTKP</option>
                    <option value="MM">MM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Kelas (Opsional - Kosongkan untuk semua kelas)
                </label>
                <select
                  value={newJadwal.nomorKelas}
                  onChange={(e) => setNewJadwal({ ...newJadwal, nomorKelas: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="">Semua Kelas (X RPL 1, 2, 3, dst)</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  💡 Kosongkan jika jadwal berlaku untuk semua nomor kelas
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mata Pelajaran</label>
                <input
                  type="text"
                  value={newJadwal.mapel}
                  onChange={(e) => setNewJadwal({ ...newJadwal, mapel: e.target.value })}
                  placeholder="Contoh: Pemrograman Web"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ruangan (Opsional)</label>
                <input
                  type="text"
                  value={newJadwal.ruangan}
                  onChange={(e) => setNewJadwal({ ...newJadwal, ruangan: e.target.value })}
                  placeholder="Contoh: Lab Komputer 1"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600"
              >
                Batal
              </button>
              <button
                onClick={handleAddJadwal}
                disabled={addingJadwal}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
              >
                {addingJadwal ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button onClick={() => router.push("/dashboard/guru")} className="text-white hover:text-blue-200 flex items-center gap-2">
                <span className="text-xl">←</span>
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-8 w-px bg-blue-400"></div>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span>📅</span>Jadwal Mengajar
                </h1>
                <p className="text-sm text-blue-200 mt-1">Lihat dan kelola jadwal mengajar Anda</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span>🔍</span> Filter Jadwal
            </h3>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
            >
              <span>➕</span> Tambah Jadwal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hari</label>
              <select value={selectedHari} onChange={(e) => setSelectedHari(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900">
                <option value="Senin">Senin</option>
                <option value="Selasa">Selasa</option>
                <option value="Rabu">Rabu</option>
                <option value="Kamis">Kamis</option>
                <option value="Jumat">Jumat</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tingkat</label>
              <select value={selectedKelas} onChange={(e) => setSelectedKelas(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900">
                <option value="">Semua Tingkat</option>
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
              <select value={selectedJurusan} onChange={(e) => setSelectedJurusan(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900">
                <option value="">Semua Jurusan</option>
                <option value="RPL">RPL</option>
                <option value="TKJ">TKJ</option>
                <option value="TJKT">TJKT</option>
                <option value="TKR">TKR</option>
                <option value="AKL">AKL</option>
                <option value="OTKP">OTKP</option>
                <option value="MM">MM</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Kelas</label>
              <select value={selectedNomor} onChange={(e) => setSelectedNomor(e.target.value)} className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900">
                <option value="">Semua Nomor</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
                <option value="7">7</option>
                <option value="8">8</option>
                <option value="9">9</option>
                <option value="10">10</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchJadwal}
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-semibold"
              >
                {loading ? "Loading..." : "Tampilkan"}
              </button>
            </div>
          </div>

          {/* Preview Filter */}
          {(selectedKelas || selectedJurusan || selectedNomor) && (
            <div className="mt-4 bg-blue-50 border-2 border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Filter aktif:</span>{" "}
                {selectedKelas && <span className="font-bold">{selectedKelas}</span>}
                {selectedJurusan && <span className="font-bold"> {selectedJurusan}</span>}
                {selectedNomor && <span className="font-bold"> {selectedNomor}</span>}
                {!selectedKelas && !selectedJurusan && !selectedNomor && "Semua Jadwal"}
              </p>
            </div>
          )}

          {jadwalList.length > 0 && (
            <div className="mt-4 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg inline-block">
              📊 Total: {jadwalList.length} jadwal
            </div>
          )}
        </div>

        {/* Table Section */}
        {jadwalList.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
              <h3 className="text-lg font-bold">📋 Jadwal {selectedHari}</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b-2">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">No</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Jam</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Kelas</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Mapel</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-700">Ruangan</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {jadwalList.map((jadwal, index) => {
                    // Check if jadwal is for specific class or all classes
                    const isSpecific = jadwal.kelas.includes(' ');
                    const kelasDisplay = isSpecific ? jadwal.kelas : `${jadwal.kelas} ${jadwal.jurusan} (Semua)`;
                    
                    return (
                      <tr key={jadwal.id} className="hover:bg-blue-50">
                        <td className="px-6 py-4 text-gray-800 font-medium">{index + 1}</td>
                        <td className="px-6 py-4 text-gray-600 font-mono">{jadwal.jamMulai} - {jadwal.jamSelesai}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-800 font-semibold">{kelasDisplay}</span>
                            {!isSpecific && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">
                                Semua Kelas
                              </span>
                            )}
                            {isSpecific && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">
                                Spesifik
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-800">{jadwal.mapel}</td>
                        <td className="px-6 py-4 text-gray-600">{jadwal.ruangan || "-"}</td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => router.push(`/dashboard/guru/absen?kelas=${jadwal.kelas}&jurusan=${jadwal.jurusan}`)}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all flex items-center gap-2"
                            >
                              <span>📋</span>
                              Absen
                            </button>
                            <button
                              onClick={() => openDeleteModal(jadwal)}
                              className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all flex items-center gap-2"
                            >
                              <span>🗑</span>
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {jadwalList.length === 0 && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Jadwal</h3>
            <p className="text-gray-600">Klik tombol "Tambah Jadwal" untuk menambahkan jadwal mengajar</p>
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