"use client";

import { useState, useEffect } from "react";
import { X, Clock, MapPin, BookOpen, Bell } from "lucide-react";

interface Jadwal {
  id: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kelas: string;
  jurusan: string;
  mapel: string;
  ruangan: string | null;
}

interface JadwalNotificationProps {
  userId: string;
  role: "GURU" | "SISWA";
  kelas?: string; // For SISWA: "X RPL 1"
  jurusan?: string; // For SISWA: "RPL"
}

export default function JadwalNotification({ userId, role, kelas, jurusan }: JadwalNotificationProps) {
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [showNotification, setShowNotification] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId && role) {
      fetchJadwalHariIni();
    }
  }, [userId, role, kelas, jurusan]);

  const fetchJadwalHariIni = async () => {
    try {
      const today = new Date();
      const hariIndonesia = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const hari = hariIndonesia[today.getDay()];

      // Build query params
      const params = new URLSearchParams({ hari });
      
      if (role === "GURU") {
        params.append("guruId", userId);
      } else if (role === "SISWA" && kelas && jurusan) {
        // Extract tingkat from kelas lengkap (e.g., "X" from "X RPL 1")
        const tingkat = kelas.split(" ")[0];
        params.append("kelas", tingkat);
        params.append("jurusan", jurusan);
      }

      const res = await fetch(`/api/jadwal?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJadwalList(data);
        
        // Show notification jika ada jadwal
        if (data.length > 0) {
          setShowNotification(true);
        }
      }
    } catch (error) {
      console.error("Error fetching jadwal:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5); // Format HH:MM
  };

  const isJadwalAktif = (jamMulai: string, jamSelesai: string) => {
    const currentTime = getCurrentTime();
    return currentTime >= jamMulai && currentTime <= jamSelesai;
  };

  const isJadwalSegera = (jamMulai: string) => {
    const currentTime = getCurrentTime();
    const [currentHour, currentMinute] = currentTime.split(":").map(Number);
    const [jamMulaiHour, jamMulaiMinute] = jamMulai.split(":").map(Number);
    
    const currentTotalMinutes = currentHour * 60 + currentMinute;
    const jamMulaiTotalMinutes = jamMulaiHour * 60 + jamMulaiMinute;
    
    const diff = jamMulaiTotalMinutes - currentTotalMinutes;
    
    // Jadwal segera jika dalam 30 menit ke depan
    return diff > 0 && diff <= 30;
  };

  if (loading || jadwalList.length === 0) {
    return null;
  }

  return (
    <>
      {/* Notification Badge - Fixed position (mobile-friendly) */}
      <button
        onClick={() => setShowNotification(!showNotification)}
        className="fixed top-20 right-4 lg:top-4 z-50 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 animate-bounce"
      >
        <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
        {jadwalList.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center animate-pulse">
            {jadwalList.length}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {showNotification && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={() => setShowNotification(false)}
          />

          {/* Notification Content - Responsive */}
          <div className="fixed top-28 right-4 left-4 sm:left-auto sm:w-96 lg:top-20 z-50 max-h-[75vh] sm:max-h-[80vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-slideInRight">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3 sm:p-4 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                <h3 className="font-bold text-base sm:text-lg">Jadwal Hari Ini</h3>
              </div>
              <button
                onClick={() => setShowNotification(false)}
                className="hover:bg-white/20 p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Jadwal List */}
            <div className="p-3 sm:p-4 space-y-3">
              {jadwalList.map((jadwal) => {
                const isAktif = isJadwalAktif(jadwal.jamMulai, jadwal.jamSelesai);
                const isSegera = isJadwalSegera(jadwal.jamMulai);

                return (
                  <div
                    key={jadwal.id}
                    className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${
                      isAktif
                        ? "bg-green-50 border-green-500 shadow-lg"
                        : isSegera
                        ? "bg-yellow-50 border-yellow-500 shadow-md"
                        : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    {/* Status Badge */}
                    {isAktif && (
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full animate-pulse">
                          <span className="w-2 h-2 bg-white rounded-full"></span>
                          <span className="hidden sm:inline">SEDANG BERLANGSUNG</span>
                          <span className="sm:hidden">BERLANGSUNG</span>
                        </span>
                      </div>
                    )}
                    {isSegera && !isAktif && (
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-yellow-500 text-white text-xs font-bold rounded-full">
                          <Clock className="w-3 h-3" />
                          <span className="hidden sm:inline">SEGERA DIMULAI</span>
                          <span className="sm:hidden">SEGERA</span>
                        </span>
                      </div>
                    )}

                    {/* Mata Pelajaran */}
                    <div className="flex items-center gap-2 mb-2">
                      <BookOpen className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${isAktif ? "text-green-600" : isSegera ? "text-yellow-600" : "text-blue-600"}`} />
                      <h4 className="font-bold text-gray-900 text-base sm:text-lg">{jadwal.mapel}</h4>
                    </div>

                    {/* Waktu */}
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700 mb-2">
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="font-semibold">
                        {jadwal.jamMulai} - {jadwal.jamSelesai}
                      </span>
                    </div>

                    {/* Kelas */}
                    <div className="text-xs sm:text-sm text-gray-700 mb-2">
                      <span className="font-semibold">Kelas:</span> {jadwal.kelas} {jadwal.jurusan}
                    </div>

                    {/* Ruangan */}
                    {jadwal.ruangan && (
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-700">
                        <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>{jadwal.ruangan}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="p-3 sm:p-4 bg-gray-50 rounded-b-2xl border-t">
              <p className="text-xs text-gray-600 text-center">
                💡 Notifikasi akan muncul otomatis saat ada jadwal hari ini
              </p>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
