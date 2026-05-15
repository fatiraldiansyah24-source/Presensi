"use client";

import { useEffect, useRef } from "react";
import { LogOut } from "lucide-react";

interface LogoutAlertProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  userName?: string;
  role?: "guru" | "siswa";
}

export default function LogoutAlert({
  isOpen,
  onConfirm,
  onCancel,
  userName = "",
  role = "siswa",
}: LogoutAlertProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      cancelRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isGuru = role === "guru";
  const gradientFrom = isGuru ? "from-blue-600" : "from-indigo-600";
  const gradientTo = isGuru ? "to-indigo-700" : "to-purple-700";
  const accentColor = isGuru ? "bg-blue-50 text-blue-700 border-blue-200" : "bg-purple-50 text-purple-700 border-purple-200";
  const confirmGradient = isGuru
    ? "from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-200"
    : "from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-200";
  const roleLabel = isGuru ? "Guru" : "Siswa";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onCancel}
        style={{ animation: "backdropIn 0.2s ease forwards" }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

        {/* Modal */}
        <div
          className="relative w-full max-w-sm z-10"
          onClick={(e) => e.stopPropagation()}
          style={{ animation: "modalIn 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards" }}
        >
          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">

            {/* Top accent bar */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${gradientFrom} ${gradientTo}`} />

            {/* Content */}
            <div className="px-8 pt-8 pb-6">

              {/* Icon */}
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${gradientFrom} ${gradientTo} flex items-center justify-center shadow-xl`}
                    style={{ animation: "iconPulse 2s ease-in-out infinite" }}>
                    <LogOut className="w-9 h-9 text-white" strokeWidth={2.5} />
                  </div>
                  {/* Ping ring */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${gradientFrom} ${gradientTo} opacity-30`}
                    style={{ animation: "ping 1.5s cubic-bezier(0,0,0.2,1) infinite" }} />
                </div>
              </div>

              {/* Title */}
              <div className="text-center mb-4">
                <h2 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">
                  Yakin mau keluar?
                </h2>
                {userName && (
                  <p className="text-sm text-gray-500 font-medium">
                    Sesi{" "}
                    <span className={`font-bold px-2 py-0.5 rounded-lg border text-xs ${accentColor}`}>
                      {roleLabel}
                    </span>{" "}
                    <span className="text-gray-700 font-semibold">{userName}</span>{" "}
                    akan diakhiri
                  </p>
                )}
                {!userName && (
                  <p className="text-sm text-gray-500">
                    Sesi kamu akan diakhiri dan kamu perlu login kembali.
                  </p>
                )}
              </div>

              {/* Warning box */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-6 flex items-start gap-3">
                <span className="text-xl mt-0.5">⚠️</span>
                <p className="text-xs text-amber-700 font-medium leading-relaxed">
                  Pastikan semua pekerjaan sudah tersimpan sebelum keluar dari sistem.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  ref={cancelRef}
                  onClick={onCancel}
                  className="flex-1 py-3.5 rounded-2xl border-2 border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 active:scale-95"
                >
                  Batal
                </button>
                <button
                  onClick={onConfirm}
                  className={`flex-1 py-3.5 rounded-2xl bg-gradient-to-r ${confirmGradient} text-white font-bold text-sm shadow-lg transition-all duration-200 active:scale-95 flex items-center justify-center gap-2`}
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes backdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes iconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes ping {
          75%, 100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </>
  );
}