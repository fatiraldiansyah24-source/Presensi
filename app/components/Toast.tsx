"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error" | "warning" | "info";
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type, isVisible, onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const config = {
    success: {
      bg: "bg-gradient-to-r from-green-500 to-emerald-600",
      icon: <CheckCircle className="w-6 h-6" />,
      border: "border-green-400",
    },
    error: {
      bg: "bg-gradient-to-r from-red-500 to-rose-600",
      icon: <XCircle className="w-6 h-6" />,
      border: "border-red-400",
    },
    warning: {
      bg: "bg-gradient-to-r from-yellow-500 to-orange-600",
      icon: <AlertCircle className="w-6 h-6" />,
      border: "border-yellow-400",
    },
    info: {
      bg: "bg-gradient-to-r from-blue-500 to-indigo-600",
      icon: <Info className="w-6 h-6" />,
      border: "border-blue-400",
    },
  };

  const { bg, icon, border } = config[type];

  return (
    <div className="fixed top-4 right-4 z-[9999] animate-slideInRight">
      <div
        className={`${bg} ${border} border-2 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[300px] max-w-md backdrop-blur-sm`}
      >
        <div className="flex-shrink-0">{icon}</div>
        <p className="flex-1 font-semibold text-sm">{message}</p>
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:bg-white/20 rounded-lg p-1 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
