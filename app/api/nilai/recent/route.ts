import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    const recentNilai = await prisma.nilai.findMany({
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            nama: true,
          },
        },
      },
    });

    return NextResponse.json(recentNilai);
  } catch (error: any) {
    console.error("Error GET /api/nilai/recent:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data nilai", error: error.message },
      { status: 500 }
    );
  }
}