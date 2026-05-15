import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { user_role } from "@prisma/client";

// GET - ambil semua user (ADMIN only)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");

  const users = await prisma.user.findMany({
    where: role ? { role: role as user_role } : undefined,
    select: {
      id: true,
      nama: true,
      nisn: true,
      role: true,
      kelas: true,
      jurusan: true,
    },
    orderBy: { nama: "asc" },
  });

  return NextResponse.json(users);
}

// POST - tambah user ADMIN atau GURU
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { nama, nisn, password, role } = body;

  if (!nama || !nisn || !password || !role) {
    return NextResponse.json(
      { error: "Semua field wajib diisi!" },
      { status: 400 }
    );
  }

  if (!["ADMIN", "GURU"].includes(role)) {
    return NextResponse.json(
      { error: "Role hanya boleh ADMIN atau GURU" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { nisn } });
  if (existing) {
    return NextResponse.json(
      { error: "NISN sudah terdaftar!" },
      { status: 400 }
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = `${role.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const newUser = await prisma.user.create({
    data: {
      id: userId,
      nama,
      nisn,
      password: hashedPassword,
      role,
    },
  });

  return NextResponse.json(
    {
      message: `${role} berhasil ditambahkan!`,
      data: { id: newUser.id, nama: newUser.nama, nisn: newUser.nisn, role: newUser.role },
    },
    { status: 201 }
  );
}

// DELETE - hapus user
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  }

  // Jangan hapus diri sendiri
  if (id === session.user.id) {
    return NextResponse.json(
      { error: "Tidak bisa menghapus akun sendiri!" },
      { status: 400 }
    );
  }

  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ message: "User berhasil dihapus!" });
}