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

    // Use raw query first to filter out any corrupt records, then fetch valid ones
    const validIds = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM nilai 
      WHERE userId = ${id} 
      AND tipe IN ('UTS','UAS','HARIAN','TUGAS','PRAKTIK','UJIAN')
      ORDER BY createdAt DESC
      LIMIT ${limit}
    `;

    const nilaiList = await prisma.nilai.findMany({
      where: { 
        userId: id,
        id: { in: validIds.map(r => r.id) }
      },
      take: limit,
      orderBy: { createdAt: "desc" },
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

    // Hitung rata-rata nilai
    const total = nilaiList.length;
    const rataRata =
      total > 0
        ? Math.round(nilaiList.reduce((sum, n) => sum + n.nilai, 0) / total)
        : 0;

    const nilaiUjian = nilaiList.filter((n) => n.tipe === "UJIAN");
    const nilaiHarian = nilaiList.filter((n) => n.tipe === "HARIAN");
    const nilaiUTS = nilaiList.filter((n) => n.tipe === "UTS");
    const nilaiUAS = nilaiList.filter((n) => n.tipe === "UAS");
    const nilaiTugas = nilaiList.filter((n) => n.tipe === "TUGAS");
    const nilaiPraktik = nilaiList.filter((n) => n.tipe === "PRAKTIK");

    return NextResponse.json({
      data: nilaiList,
      stats: {
        total,
        rataRata,
        totalUjian: nilaiUjian.length,
        totalHarian: nilaiHarian.length,
        totalUTS: nilaiUTS.length,
        totalUAS: nilaiUAS.length,
        totalTugas: nilaiTugas.length,
        totalPraktik: nilaiPraktik.length,
        rataRataUjian:
          nilaiUjian.length > 0
            ? Math.round(
                nilaiUjian.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiUjian.length
              )
            : 0,
        rataRataHarian:
          nilaiHarian.length > 0
            ? Math.round(
                nilaiHarian.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiHarian.length
              )
            : 0,
        rataRataUTS:
          nilaiUTS.length > 0
            ? Math.round(
                nilaiUTS.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiUTS.length
              )
            : 0,
        rataRataUAS:
          nilaiUAS.length > 0
            ? Math.round(
                nilaiUAS.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiUAS.length
              )
            : 0,
        rataRataTugas:
          nilaiTugas.length > 0
            ? Math.round(
                nilaiTugas.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiTugas.length
              )
            : 0,
        rataRataPraktik:
          nilaiPraktik.length > 0
            ? Math.round(
                nilaiPraktik.reduce((sum, n) => sum + n.nilai, 0) /
                  nilaiPraktik.length
              )
            : 0,
      },
    });
  } catch (error: any) {
    console.error("Error GET /api/nilai/siswa/[id]:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data nilai", error: error.message },
      { status: 500 }
    );
  }
}