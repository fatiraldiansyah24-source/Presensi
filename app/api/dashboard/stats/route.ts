// app/api/dashboard/stats/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Untuk GURU
    if (session.user.role === "GURU") {
      // Total siswa
      const totalSiswa = await prisma.user.count({
        where: { role: "SISWA" }
      });

      // Jumlah kelas yang diampu (unique kelas)
      const kelasResult = await prisma.user.findMany({
        where: { role: "SISWA" },
        select: { kelas: true },
        distinct: ['kelas'],
      });
      const jumlahKelas = kelasResult.length;

      // Absen hari ini
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const absenHariIni = await prisma.absen.count({
        where: {
          tanggal: {
            gte: today,
          },
          status: "HADIR"
        }
      });

      // Tugas/Nilai pending (contoh: siswa yang belum ada nilai bulan ini)
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const nilaiCount = await prisma.nilai.count({
        where: {
          createdAt: {
            gte: firstDayOfMonth,
          }
        }
      });
      // Asumsi: total siswa - yang sudah ada nilai = pending
      const tugasPending = totalSiswa - nilaiCount;

      return NextResponse.json({
        totalSiswa,
        jumlahKelas,
        absenHariIni,
        tugasPending: tugasPending > 0 ? tugasPending : 0,
      });
    }

    // Untuk SISWA
    if (session.user.role === "SISWA") {
      const userId = session.user.id;

      // Kehadiran (persentase)
      const totalAbsen = await prisma.absen.count({
        where: { userId }
      });
      
      const totalHadir = await prisma.absen.count({
        where: { userId, status: "HADIR" }
      });
      
      const persentaseKehadiran = totalAbsen > 0 
        ? Math.round((totalHadir / totalAbsen) * 100) 
        : 0;

      // Rata-rata nilai
      const nilaiData = await prisma.nilai.findMany({
        where: { userId },
        select: { nilai: true }
      });
      
      const rataRataNilai = nilaiData.length > 0
        ? Math.round(nilaiData.reduce((sum, n) => sum + n.nilai, 0) / nilaiData.length)
        : 0;

      // Tugas selesai (total nilai yang ada)
      const tugasSelesai = nilaiData.length;

      // Peringkat kelas (simplified - by rata-rata nilai)
      const kelasUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { kelas: true, jurusan: true }
      });

      let peringkat = 0;
      if (kelasUser?.kelas) {
        // Ambil semua siswa di kelas yang sama dengan nilai mereka
        const siswaKelas = await prisma.user.findMany({
          where: {
            role: "SISWA",
            kelas: kelasUser.kelas,
            jurusan: kelasUser.jurusan
          },
          include: {
            nilai: {
              select: { nilai: true }
            }
          }
        });

        // Hitung rata-rata tiap siswa dan ranking
        const rankings = siswaKelas.map(s => {
          const avg = s.nilai.length > 0
            ? s.nilai.reduce((sum, n) => sum + n.nilai, 0) / s.nilai.length
            : 0;
          return { id: s.id, avg };
        }).sort((a, b) => b.avg - a.avg);

        peringkat = rankings.findIndex(r => r.id === userId) + 1;
      }

      return NextResponse.json({
        persentaseKehadiran,
        rataRataNilai,
        tugasSelesai,
        peringkat,
        totalTugas: 28, // Dummy, bisa disesuaikan
      });
    }

    return NextResponse.json({ error: "Invalid role" }, { status: 400 });

  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data statistik" },
      { status: 500 }
    );
  }
}