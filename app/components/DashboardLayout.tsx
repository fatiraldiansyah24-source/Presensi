"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Menu, X, Home, ClipboardList, FileText, LogOut, User } from "lucide-react";
import JadwalNotification from "./JadwalNotification";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [role, setRole] = useState<string>("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedRole = localStorage.getItem("role");
      setRole(storedRole || "");
    }
  }, []);

  const menuGuru = [
    { name: "Dashboard", path: "/dashboard/guru", icon: Home },
    { name: "Absen", path: "/dashboard/guru/absen", icon: ClipboardList },
    { name: "Nilai", path: "/dashboard/guru/nilai", icon: FileText },
    { name: "Siswa", path: "/dashboard/guru/siswa", icon: User },
    { name: "Jadwal", path: "/dashboard/guru/jadwal", icon: ClipboardList },
  ];

  const menuSiswa = [
    { name: "Dashboard", path: "/dashboard/siswa", icon: Home },
    { name: "Absen", path: "/dashboard/siswa/absen", icon: ClipboardList },
    { name: "Nilai", path: "/dashboard/siswa/nilai", icon: FileText },
    { name: "Jadwal", path: "/dashboard/siswa/jadwal", icon: ClipboardList },
  ];

  const menus = role === "GURU" ? menuGuru : menuSiswa;

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white z-40 shadow-lg">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <h1 className="text-lg font-semibold">
              Dashboard {role || ""}
            </h1>
          </div>
          <button
            onClick={() => signOut()}
            className="p-2 hover:bg-red-600 bg-red-500 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop & Mobile Slide-in */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 bg-slate-900 text-white shadow-xl p-6 flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Desktop Header */}
        <h1 className="hidden lg:block text-2xl font-semibold mb-8 border-b border-slate-700 pb-4">
          Dashboard {role || ""}
        </h1>

        {/* Mobile Spacer */}
        <div className="lg:hidden h-4" />

        <nav className="space-y-2 flex-1">
          {menus.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                  pathname === item.path
                    ? "bg-blue-500 text-white shadow-lg"
                    : "text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Logout Button */}
        <button
          onClick={() => signOut()}
          className="hidden lg:flex items-center justify-center gap-2 mt-8 bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-white shadow-inner relative pt-20 lg:pt-0">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Jadwal Notification */}
          {session?.user?.id && role && (role === "GURU" || role === "SISWA") && (
            <JadwalNotification 
              userId={session.user.id} 
              role={role as "GURU" | "SISWA"}
              kelas={session.user.kelas}
              jurusan={session.user.jurusan}
            />
          )}
          
          {children}
        </div>
      </main>
    </div>
  );
}
