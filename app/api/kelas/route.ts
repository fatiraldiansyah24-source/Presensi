import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Ambil semua kelas
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const jurusan = searchParams.get('jurusan');

    const kelasList = await prisma.kelas.findMany({
      where: jurusan ? { jurusanNama: jurusan } : undefined,
      include: {
        waliKelas: { select: { id: true, nama: true } },
      },
      orderBy: [{ tingkat: 'asc' }, { nomor: 'asc' }],
    });

    return NextResponse.json(kelasList);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Tambah kelas
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tingkat, jurusanNama, nomor } = body;

    if (!tingkat?.trim() || !jurusanNama?.trim() || !nomor) {
      return NextResponse.json({ error: 'Tingkat, jurusan, dan nomor wajib diisi!' }, { status: 400 });
    }

    const jurusanNamaTrimmed = jurusanNama.trim();

    // ✅ Validasi foreign key — jurusanNama harus ada di tabel jurusan
    const jurusanExist = await prisma.jurusan.findUnique({ where: { nama: jurusanNamaTrimmed } });
    if (!jurusanExist) {
      return NextResponse.json({
        error: `Jurusan "${jurusanNamaTrimmed}" tidak ditemukan! Tambahkan jurusan dulu di tab Jurusan.`
      }, { status: 400 });
    }

    const namaKelas = `${tingkat.trim()} ${jurusanNamaTrimmed} ${nomor}`;

    // Cek duplikat
    const existing = await prisma.kelas.findFirst({
      where: { tingkat: tingkat.trim(), jurusanNama: jurusanNamaTrimmed, nomor: Number(nomor) }
    });
    if (existing) {
      return NextResponse.json({ error: `Kelas "${namaKelas}" sudah ada!` }, { status: 400 });
    }

    const kelas = await prisma.kelas.create({
      data: {
        nama: namaKelas,
        tingkat: tingkat.trim(),
        jurusanNama: jurusanNamaTrimmed,
        nomor: Number(nomor),
      },
    });

    return NextResponse.json(kelas, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT - Update wali kelas
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, waliKelasId } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID kelas wajib diisi!' }, { status: 400 });
    }

    const kelas = await prisma.kelas.update({
      where: { id },
      data: { waliKelasId: waliKelasId || null },
    });

    return NextResponse.json(kelas);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - Hapus kelas
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID kelas wajib diisi!' }, { status: 400 });
    }

    await prisma.kelas.delete({ where: { id } });
    return NextResponse.json({ message: 'Kelas berhasil dihapus!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}