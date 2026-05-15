import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";


export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const kelas = searchParams.get("kelas");
    const jurusan = searchParams.get("jurusan");
    const role = searchParams.get("role"); 

    const whereClause: any = {
      role: role === "GURU" ? "GURU" : "SISWA",
    };

    if (kelas) whereClause.kelas = kelas;
    if (jurusan) whereClause.jurusan = jurusan;

    const list = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        nama: true,
        nisn: true,
        kelas: true,
        jurusan: true,
        jenis_kelamin: true,
        role: true,
      },
      orderBy: { nama: "asc" },
    });

    return NextResponse.json(list);
  } catch (error: any) {
    console.error("Error GET /api/siswa:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nama, nisn, kelas, jurusan, password, jenis_kelamin, role } = body;

    if (!nama?.trim() || !nisn?.trim()) {
      return NextResponse.json({ error: "Nama dan NISN wajib diisi!" }, { status: 400 });
    }

    const userRole = role === "GURU" ? "GURU" : "SISWA";

    
    if (userRole === "SISWA" && (!kelas || !jurusan || !jenis_kelamin)) {
      return NextResponse.json({ error: "Kelas, jurusan, dan jenis kelamin wajib diisi untuk siswa!" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { nisn } });
    if (existing) {
      return NextResponse.json({ error: "NISN sudah terdaftar!" }, { status: 400 });
    }

    // Jika password kosong, gunakan NISN sebagai password default
    const finalPassword = password?.trim() || nisn.trim();
    const hashedPassword = await bcrypt.hash(finalPassword, 10);
    const userId = `${userRole.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const newUser = await prisma.user.create({
      data: {
        id: userId,
        nama: nama.trim(),
        nisn: nisn.trim(),
        kelas: kelas || "",
        jurusan: jurusan || "",
        jenis_kelamin: jenis_kelamin || "L",
        password: hashedPassword,
        role: userRole,
      },
    });

    return NextResponse.json({
      message: `${userRole === "GURU" ? "Guru" : "Siswa"} berhasil ditambahkan!`,
      data: { id: newUser.id, nama: newUser.nama, nisn: newUser.nisn }
    }, { status: 201 });
  } catch (error: any) {
    console.error("Error POST /api/siswa:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}