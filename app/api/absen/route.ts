import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { validateAbsenDate, validateAbsenStatus } from "@/lib/validations";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    // Add authorization check - only GURU can create absen
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "GURU") {
      return NextResponse.json({ error: "Unauthorized - Hanya guru yang bisa input absensi" }, { status: 401 });
    }

    const body = await req.json();
    const { absenData, kelas, jurusan, tanggal } = body;

    if (!absenData || Object.keys(absenData).length === 0) {
      return NextResponse.json(
        { error: "Data absensi kosong!" },
        { status: 400 }
      );
    }

    // Validate tanggal
    const dateStr = tanggal || new Date().toISOString().split("T")[0];
    const savedDate = new Date(dateStr + "T12:00:00.000Z");
    
    if (!validateAbsenDate(savedDate)) {
      return NextResponse.json(
        { error: "Tanggal absensi tidak valid - tidak boleh masa depan" },
        { status: 400 }
      );
    }

    const absenEntries = [];
    const errors = [];

    for (const [userId, status] of Object.entries(absenData)) {
      // Validate status
      if (!validateAbsenStatus(status as string)) {
        errors.push(`Status tidak valid untuk user ${userId}: ${status}`);
        continue;
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        errors.push(`User dengan ID ${userId} tidak ditemukan`);
        continue;
      }

      const absenId = `absen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      absenEntries.push({
        id: absenId,
        userId,
        status: status as "HADIR" | "ALPA" | "SAKIT" | "IZIN",
        tanggal: savedDate,
        kelas: kelas || user.kelas,
        jurusan: jurusan || user.jurusan,
      });
    }

    if (absenEntries.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data valid untuk disimpan", details: errors },
        { status: 400 }
      );
    }

    await prisma.absen.createMany({
      data: absenEntries,
      skipDuplicates: true,
    });

    return NextResponse.json({
      message: "Absensi berhasil disimpan!",
      count: absenEntries.length,
      tanggal: savedDate.toISOString(),
      warnings: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Error POST /api/absen:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan absensi", details: error.message },
      { status: 500 }
    );
  }
}

// GET - Ambil data absensi
export async function GET(req: NextRequest) {
  try {
    // Add authorization check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const kelas = searchParams.get("kelas");
    const jurusan = searchParams.get("jurusan");
    const tanggal = searchParams.get("tanggal");
    const userId = searchParams.get("userId");

    const where: any = {};

    // If SISWA, only show their own absen
    if (session.user?.role === "SISWA") {
      where.userId = session.user.id;
    } else if (userId) {
      // GURU/ADMIN can filter by userId
      where.userId = userId;
    }

    if (kelas) where.kelas = kelas;
    if (jurusan) where.jurusan = jurusan;

    // ✅ FIX: Pakai range full day UTC, data noon UTC pasti masuk range ini
    if (tanggal) {
      const startOfDay = new Date(tanggal + "T00:00:00.000Z");
      const endOfDay = new Date(tanggal + "T23:59:59.999Z");

      where.tanggal = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const absenList = await prisma.absen.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            nisn: true,
            kelas: true,
            jurusan: true,
          },
        },
      },
      orderBy: {
        tanggal: "desc",
      },
    });

    return NextResponse.json(absenList);
  } catch (error: any) {
    console.error("Error GET /api/absen:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data absensi", error: error.message },
      { status: 500 }
    );
  }
}