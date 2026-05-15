"use client";

import { useState } from "react";
import { useAbsenLogic } from "./useAbsenLogic";

export default function AbsenGuru() {
  const {
    status,
    siswaList,
    filteredSiswaList,
    loading,
    selectedKelas,
    setSelectedKelas,
    selectedJurusan,
    setSelectedJurusan,
    selectedNomor,
    setSelectedNomor,
    searchNama,
    setSearchNama,
    absenData,
    saving,
    showModal,
    setShowModal,
    showDeleteModal,
    siswaToDelete,
    deletingSiswaId,
    newSiswa,
    setNewSiswa,
    addingSiswa,
    showSuccess,
    successMessage,
    showError,
    errorMessage,
    fetchSiswa,
    handleAddSiswa,
    openDeleteModal,
    closeDeleteModal,
    confirmDeleteSiswa,
    handleAbsenChange,
    handleSubmit,
    handleReset,
    handleLogout,
    jurusanList,        
    filteredKelasList,  
  } = useAbsenLogic();

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    return `${dayName}, ${day} ${monthName} ${year}`;
  };

  const handleSubmitWithDate = async () => {
    await handleSubmit(selectedDate);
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
      {showDeleteModal && siswaToDelete && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-scaleIn">
            <div className="text-center mb-6">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-4xl">⚠</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Konfirmasi Hapus</h2>
              <p className="text-gray-600">Apakah Anda yakin ingin menghapus siswa ini?</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Nama:</span>
                <span className="font-semibold text-gray-800">{siswaToDelete.nama}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">NISN:</span>
                <span className="font-semibold text-gray-800">{siswaToDelete.nisn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Kelas:</span>
                <span className="font-semibold text-gray-800">{siswaToDelete.kelas} {siswaToDelete.jurusan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Jenis Kelamin:</span>
                <span className="font-semibold text-gray-800">
                  {siswaToDelete.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                </span>
              </div>
            </div>

            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
              <p className="text-sm text-red-800">
                <span className="font-bold">Peringatan:</span> Data yang dihapus tidak dapat dikembalikan!
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={deletingSiswaId !== null}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 transition-all"
              >
                Batal
              </button>
              <button
                onClick={confirmDeleteSiswa}
                disabled={deletingSiswaId !== null}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:bg-gray-400 transition-all flex items-center justify-center gap-2"
              >
                {deletingSiswaId ? (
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

      {/* Modal Tambah Siswa */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-scaleIn">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <span>➕</span> Tambah Siswa Baru
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                <input
                  type="text"
                  value={newSiswa.nama}
                  onChange={(e) => setNewSiswa({ ...newSiswa, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">NISN</label>
                <input
                  type="text"
                  value={newSiswa.nisn}
                  onChange={(e) => setNewSiswa({ ...newSiswa, nisn: e.target.value })}
                  placeholder="Contoh: 0051234567"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                />
              </div>

              {/* Tingkat */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tingkat</label>
                <select
                  value={newSiswa.tingkat}
                  onChange={(e) => setNewSiswa({ ...newSiswa, tingkat: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="">Pilih Tingkat</option>
                  <option value="X">Kelas X</option>
                  <option value="XI">Kelas XI</option>
                  <option value="XII">Kelas XII</option>
                </select>
              </div>

              {/* Jurusan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan</label>
                <select
                  value={newSiswa.jurusan}
                  onChange={(e) => setNewSiswa({ ...newSiswa, jurusan: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="">Pilih Jurusan</option>
                  {jurusanList.map(j => (
                    <option key={j.id} value={j.kode}>{j.kode} - {j.nama}</option>
                  ))}
                </select>
              </div>

              {/* Nomor Kelas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Kelas</label>
                <select
                  value={newSiswa.nomorKelas}
                  onChange={(e) => setNewSiswa({ ...newSiswa, nomorKelas: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="">Pilih Nomor</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>

              {/* Preview Kelas */}
              {newSiswa.tingkat && newSiswa.jurusan && newSiswa.nomorKelas && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-gray-700">
                    <span className="font-bold">Kelas:</span> {newSiswa.tingkat} {newSiswa.jurusan} {newSiswa.nomorKelas}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                <select
                  value={newSiswa.jenis_kelamin}
                  onChange={(e) => setNewSiswa({ ...newSiswa, jenis_kelamin: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                >
                  <option value="">Pilih Jenis Kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="text"
                  value={newSiswa.password}
                  onChange={(e) => setNewSiswa({ ...newSiswa, password: e.target.value })}
                  placeholder="Kosongkan untuk pakai NISN sebagai password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  style={{ color: '#111827', backgroundColor: '#FFF' }}
                />
                <p className="text-xs text-gray-500 mt-1">💡 Jika dikosongkan, password otomatis = NISN</p>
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
                onClick={handleAddSiswa}
                disabled={addingSiswa}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
              >
                {addingSiswa ? "Menyimpan..." : "Simpan"}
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
              <button onClick={() => window.history.back()} className="text-white hover:text-blue-200 flex items-center gap-2">
                <span className="text-xl">←</span>
                <span className="font-medium">Kembali</span>
              </button>
              <div className="h-8 w-px bg-blue-400"></div>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span>📋</span>Input Absensi Siswa
                </h1>
                <p className="text-sm text-blue-200 mt-1">Catat kehadiran siswa</p>
              </div>
            </div>
            <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold">
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span>🔍</span> Filter Siswa
            </h3>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 flex items-center gap-2"
            >
              <span>➕</span> Tambah Siswa
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Date Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">📅 Tanggal Absen</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Tingkat */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">🎓 Tingkat</label>
              <select
                value={selectedKelas}
                onChange={(e) => setSelectedKelas(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 font-semibold"
              >
                <option value="">Pilih Tingkat</option>
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>

            {/* Jurusan */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">🏫 Jurusan</label>
              <select
                value={selectedJurusan}
                onChange={(e) => setSelectedJurusan(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 font-semibold"
              >
                <option value="">Pilih Jurusan</option>
                {jurusanList.map(j => (
                  <option key={j.id} value={j.kode}>{j.kode} - {j.nama}</option>
                ))}
              </select>
            </div>

            {/* Nomor Kelas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">🔢 Nomor</label>
              <select
                value={selectedNomor}
                onChange={(e) => setSelectedNomor(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 font-semibold"
              >
                <option value="">Pilih Nomor</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                  <option key={num} value={num}>{num}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchSiswa}
                disabled={loading || !selectedKelas || !selectedJurusan || !selectedNomor}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-semibold transition-colors"
              >
                {loading ? "⏳ Loading..." : "📋 Tampilkan"}
              </button>
            </div>
          </div>

          {/* Search Nama */}
          {siswaList.length > 0 && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">🔎 Cari Siswa</label>
              <input
                type="text"
                value={searchNama}
                onChange={(e) => setSearchNama(e.target.value)}
                placeholder="Ketik nama siswa..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg"
                style={{ color: '#111827', backgroundColor: '#FFF' }}
              />
            </div>
          )}

          {/* Preview Kelas */}
          {selectedKelas && selectedJurusan && selectedNomor && (
            <div className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border-2 border-blue-200">
              <p className="text-sm text-gray-600 mb-1">Preview Kelas:</p>
              <p className="text-2xl font-bold text-blue-700">{selectedKelas} {selectedJurusan} {selectedNomor}</p>
            </div>
          )}

          {siswaList.length > 0 && (
            <div className="mt-4 flex items-center gap-3">
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg inline-flex items-center gap-2">
                <span className="font-bold">📊 Total:</span> {siswaList.length} siswa
              </div>
              <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg inline-flex items-center gap-2 font-semibold">
                <span>📅</span> {formatDateDisplay(selectedDate)}
              </div>
              <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg inline-flex items-center gap-2 font-semibold">
                <span>🏫</span> {selectedKelas} {selectedJurusan} {selectedNomor}
              </div>
            </div>
          )}
        </div>

        {/* Table Section */}
        {filteredSiswaList.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                👥 Daftar Siswa Kelas {selectedKelas} {selectedJurusan} {selectedNomor}
                <span className="text-sm font-normal bg-white/20 px-3 py-1 rounded-full">
                  {formatDateDisplay(selectedDate)}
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
                      Status Absen
                      <div className="text-xs font-normal text-gray-500 mt-1">
                        {new Date(selectedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-700">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredSiswaList.map((siswa, index) => (
                    <tr key={siswa.id} className="hover:bg-blue-50">
                      <td className="px-6 py-4 text-gray-800 font-medium">{index + 1}</td>
                      <td className="px-6 py-4 text-gray-600 font-mono">{siswa.nisn}</td>
                      <td className="px-6 py-4 text-gray-800 font-semibold">{siswa.nama}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          siswa.jenis_kelamin === "L"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-pink-100 text-pink-700"
                        }`}>
                          {siswa.jenis_kelamin === "L" ? "♂ L" : "♀ P"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleAbsenChange(siswa.id, "HADIR")}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                              absenData[siswa.id] === "HADIR" ? "bg-green-600 text-white scale-105 shadow-lg" : "bg-gray-200 text-gray-700 hover:bg-green-100"
                            }`}
                          >
                            ✓ Hadir
                          </button>
                          <button
                            onClick={() => handleAbsenChange(siswa.id, "SAKIT")}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                              absenData[siswa.id] === "SAKIT" ? "bg-yellow-500 text-white scale-105 shadow-lg" : "bg-gray-200 text-gray-700 hover:bg-yellow-100"
                            }`}
                          >
                            ⚕ Sakit
                          </button>
                          <button
                            onClick={() => handleAbsenChange(siswa.id, "IZIN")}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                              absenData[siswa.id] === "IZIN" ? "bg-blue-500 text-white scale-105 shadow-lg" : "bg-gray-200 text-gray-700 hover:bg-blue-100"
                            }`}
                          >
                            📝 Izin
                          </button>
                          <button
                            onClick={() => handleAbsenChange(siswa.id, "ALPA")}
                            className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                              absenData[siswa.id] === "ALPA" ? "bg-red-600 text-white scale-105 shadow-lg" : "bg-gray-200 text-gray-700 hover:bg-red-100"
                            }`}
                          >
                            ✗ Alpa
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => openDeleteModal(siswa)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all flex items-center gap-2"
                          >
                            <span>🗑</span>
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer Summary & Actions */}
            <div className="bg-gray-50 px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <div className="flex gap-3">
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">Total: </span>
                    <span className="text-lg font-bold text-blue-600">{filteredSiswaList.length}</span>
                  </div>
                  <div className="bg-green-100 px-4 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">Hadir: </span>
                    <span className="text-lg font-bold text-green-600">
                      {Object.values(absenData).filter(s => s === "HADIR").length}
                    </span>
                  </div>
                  <div className="bg-yellow-100 px-4 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">Sakit: </span>
                    <span className="text-lg font-bold text-yellow-600">
                      {Object.values(absenData).filter(s => s === "SAKIT").length}
                    </span>
                  </div>
                  <div className="bg-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">Izin: </span>
                    <span className="text-lg font-bold text-blue-600">
                      {Object.values(absenData).filter(s => s === "IZIN").length}
                    </span>
                  </div>
                  <div className="bg-red-100 px-4 py-2 rounded-lg">
                    <span className="text-sm text-gray-700">Alpa: </span>
                    <span className="text-lg font-bold text-red-600">
                      {Object.values(absenData).filter(s => s === "ALPA").length}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={handleReset} className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 font-semibold">
                    🔄 Reset
                  </button>
                  <button
                    onClick={handleSubmitWithDate}
                    disabled={saving}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-bold disabled:from-gray-400 transition-all shadow-lg hover:shadow-xl"
                  >
                    {saving ? "Menyimpan..." : "💾 Simpan Absensi"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {siswaList.length === 0 && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Pilih Tingkat, Jurusan, dan Nomor Kelas</h3>
            <p className="text-gray-600">Silakan pilih tingkat, jurusan, dan nomor kelas untuk menampilkan daftar siswa</p>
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