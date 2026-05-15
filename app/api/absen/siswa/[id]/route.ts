import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "100");

    // Cek user ada
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    const absenList = await prisma.absen.findMany({
      where: { userId: id },
      take: limit,
      orderBy: { tanggal: "desc" },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            nisn: true,
          },
        },
      },
    });

    // Hitung statistik
    const total = absenList.length;
    const hadir = absenList.filter((a) => a.status === "HADIR").length;
    const sakit = absenList.filter((a) => a.status === "SAKIT").length;
    const izin = absenList.filter((a) => a.status === "IZIN").length;
    const alpa = absenList.filter((a) => a.status === "ALPA").length;

    return NextResponse.json({
      data: absenList,
      stats: {
        total,
        hadir,
        sakit,
        izin,
        alpa,
        persentaseHadir: total > 0 ? Math.round((hadir / total) * 100) : 0,
      },
    });
  } catch (error: any) {
    console.error("Error GET /api/absen/siswa/[id]:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data absen", error: error.message },
      { status: 500 }
    );
  }
}