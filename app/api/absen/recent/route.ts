import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    const recentAbsen = await prisma.absen.findMany({
      take: limit,
      orderBy: {
        tanggal: "desc",
      },
      include: {
        user: {
          select: {
            nama: true,
          },
        },
      },
    });

    return NextResponse.json(recentAbsen);
  } catch (error: any) {
    console.error("Error GET /api/absen/recent:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data absen", error: error.message },
      { status: 500 }
    );
  }
}