import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const siswa = await prisma.user.findUnique({
      where: { id, role: "SISWA" },
    });

    if (!siswa) {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(siswa);
  } catch (error: any) {
    console.error("❌ Error GET siswa:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data siswa", details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { nisn, nama, kelas, jurusan } = body;

    console.log("🔄 Updating siswa with ID:", id);
    console.log("📝 Data:", body);

    if (!nisn || !nama || !kelas || !jurusan) {
      return NextResponse.json(
        { error: "Semua field harus diisi!" },
        { status: 400 }
      );
    }

    const existingSiswa = await prisma.user.findUnique({
      where: { id, role: "SISWA" },
    });

    if (!existingSiswa) {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    const nisnConflict = await prisma.user.findFirst({
      where: {
        nisn: nisn,
        role: "SISWA",
        NOT: { id },
      },
    });

    if (nisnConflict) {
      return NextResponse.json(
        { error: `NISN ${nisn} sudah digunakan oleh siswa lain!` },
        { status: 400 }
      );
    }

    const updatedSiswa = await prisma.user.update({
      where: { id },
      data: {
        nisn,
        nama,
        kelas,
        jurusan,
      },
    });

    console.log("✅ Siswa berhasil diupdate:", updatedSiswa);

    return NextResponse.json({
      message: "Siswa berhasil diupdate",
      data: updatedSiswa,
    });
  } catch (error: any) {
    console.error("❌ Error UPDATE siswa:", error);
    return NextResponse.json(
      { error: "Gagal update siswa", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log("🗑 Deleting user with ID:", id);

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "User tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    console.log("✅ User berhasil dihapus");

    return NextResponse.json({
      message: "User berhasil dihapus",
      deletedId: id,
    });
  } catch (error: any) {
    console.error("❌ Error DELETE user:", error);
    return NextResponse.json(
      { error: "Gagal hapus user", details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { oldPassword, newPassword } = body;

    console.log("🔐 PATCH password request untuk siswa ID:", id);

    if (!oldPassword || !newPassword) {
      return NextResponse.json(
        { error: "Password lama dan password baru harus diisi!" },
        { status: 400 }
      );
    }

    if (newPassword.length < 3) {
      return NextResponse.json(
        { error: "Password baru harus minimal 3 karakter!" },
        { status: 400 }
      );
    }

    const siswa = await prisma.user.findUnique({
      where: { id },
    });

    if (!siswa || siswa.role !== "SISWA") {
      return NextResponse.json(
        { error: "Siswa tidak ditemukan!" },
        { status: 404 }
      );
    }

    console.log("🔐 Memverifikasi password lama...");
    const isOldPasswordValid = await bcrypt.compare(oldPassword, siswa.password);

    if (!isOldPasswordValid) {
      console.log("❌ Password lama salah");
      return NextResponse.json(
        { error: "Password lama salah!" },
        { status: 400 }
      );
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id },
      data: {
        password: hashedNewPassword,
      },
    });

    console.log("✅ Password berhasil diupdate");

    return NextResponse.json({
      message: "Password berhasil diperbarui!",
    });
  } catch (error: any) {
    console.error("❌ Error PATCH password siswa:", error);
    return NextResponse.json(
      { error: "Gagal mengubah password", details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}