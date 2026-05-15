"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Sidebar() {
  const { data: session } = useSession();
  const role = session?.user?.role;

  return (
    <aside className="w-64 h-screen bg-gray-800 text-white flex flex-col p-4">
      <h2 className="text-xl font-bold mb-8">Absen & Nilai</h2>
      <nav className="flex flex-col gap-4">
        {role === "GURU" ? (
          <>
            <Link href="/dashboard/guru" className="hover:text-blue-300">
              🧑‍🏫 Kelola Nilai & Absen
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard/siswa" className="hover:text-blue-300">
              📋 Nilai & Absensi Saya
            </Link>
          </>
        )}
        <Link href="/login" className="mt-auto text-red-400 hover:text-red-300">
          Logout
        </Link>
      </nav>
    </aside>
  );
}
