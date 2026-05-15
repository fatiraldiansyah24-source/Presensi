import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { validateNilai, validateNilaiTipe } from "@/lib/validations";
import prisma from "@/lib/prisma";

// POST - Simpan nilai siswa
export async function POST(req: NextRequest) {
  try {
    // Add authorization check - only GURU can create nilai
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "GURU") {
      return NextResponse.json({ error: "Unauthorized - Hanya guru yang bisa input nilai" }, { status: 401 });
    }

    const body = await req.json();
    console.log('📥 Received nilai POST:', JSON.stringify(body, null, 2));
    
    const { nilaiEntries, kelas, jurusan, pelajaran } = body;

    if (!nilaiEntries || nilaiEntries.length === 0) {
      return NextResponse.json(
        { error: "Data nilai kosong!" },
        { status: 400 }
      );
    }

    if (!pelajaran) {
      return NextResponse.json(
        { error: "Mata pelajaran harus diisi!" },
        { status: 400 }
      );
    }

    const validEntries = [];
    const errors = [];

    // Validate & transform data
    for (const entry of nilaiEntries) {
      const { userId, tipe, nilai } = entry;
      // Use entry.pelajaran if provided, otherwise fall back to body-level pelajaran
      const entryPelajaran = entry.pelajaran || pelajaran;

      console.log(`🔍 Processing entry for user ${userId}:`, { tipe, nilai, pelajaran: entryPelajaran });

      // Validate tipe nilai - must be non-empty and valid
      if (!tipe || !validateNilaiTipe(tipe)) {
        console.log(`❌ Invalid tipe for user ${userId}: "${tipe}" (type: ${typeof tipe})`);
        errors.push(`Tipe nilai tidak valid untuk user ${userId}: "${tipe}" (harus UTS/UAS/HARIAN/TUGAS/PRAKTIK/UJIAN)`);
        continue;
      }
      
      console.log(`✅ Tipe valid for user ${userId}: "${tipe}"`);

      // Validate pelajaran
      if (!entryPelajaran || !entryPelajaran.trim()) {
        console.log(`❌ Empty pelajaran for user ${userId}`);
        errors.push(`Mata pelajaran tidak boleh kosong untuk user ${userId}`);
        continue;
      }

      // Validate nilai range
      const nilaiNum = parseInt(String(nilai));
      if (isNaN(nilaiNum) || !validateNilai(nilaiNum)) {
        errors.push(`Nilai tidak valid untuk user ${userId}: ${nilai} (harus 0-100)`);
        continue;
      }

      // Cek apakah user ada
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        errors.push(`User dengan ID ${userId} tidak ditemukan`);
        continue;
      }

      // Generate ID unik
      const nilaiId = `nilai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      validEntries.push({
        id: nilaiId,
        userId,
        pelajaran: entryPelajaran.trim(),
        tipe: tipe as "UTS" | "UAS" | "HARIAN" | "TUGAS" | "PRAKTIK" | "UJIAN",
        nilai: nilaiNum,
      });
    }

    if (validEntries.length === 0) {
      console.log('❌ No valid entries to save. Errors:', errors);
      return NextResponse.json(
        { error: "Tidak ada data valid untuk disimpan", details: errors },
        { status: 400 }
      );
    }

    console.log(`✅ Saving ${validEntries.length} valid entries:`, validEntries.map(e => `${e.pelajaran} (${e.tipe})`));

    // Simpan ke database
    await prisma.nilai.createMany({
      data: validEntries,
      skipDuplicates: true,
    });

    console.log('✅ Successfully saved to database');

    return NextResponse.json({
      message: "Nilai berhasil disimpan!",
      count: validEntries.length,
      pelajaran,
      warnings: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error("Error POST /api/nilai:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan nilai", details: error.message },
      { status: 500 }
    );
  }
}

// GET - Ambil data nilai (opsional)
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
    const pelajaran = searchParams.get("pelajaran");
    const userId = searchParams.get("userId");

    const where: any = {};
    
    // If SISWA, only show their own nilai
    if (session.user?.role === "SISWA") {
      where.userId = session.user.id;
    } else if (userId) {
      // GURU/ADMIN can filter by userId
      where.userId = userId;
    }

    if (pelajaran) {
      where.pelajaran = pelajaran;
    }

    const nilaiList = await prisma.nilai.findMany({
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
        createdAt: "desc",
      },
    });

    // Filter by kelas/jurusan if provided
    let filteredList = nilaiList;
    if (kelas) {
      filteredList = filteredList.filter(n => n.user.kelas === kelas);
    }
    if (jurusan) {
      filteredList = filteredList.filter(n => n.user.jurusan === jurusan);
    }

    return NextResponse.json(filteredList);
  } catch (error: any) {
    console.error("Error GET /api/nilai:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data nilai", error: error.message },
      { status: 500 }
    );
  }
}