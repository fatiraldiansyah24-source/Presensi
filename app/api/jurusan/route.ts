import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Ambil semua jurusan
export async function GET() {
  try {
    const jurusan = await prisma.jurusan.findMany({ orderBy: { nama: 'asc' } });
    return NextResponse.json(jurusan);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST - Tambah jurusan (kode di-generate otomatis dari nama)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nama } = body;

    if (!nama?.trim()) {
      return NextResponse.json({ error: 'Nama jurusan wajib diisi!' }, { status: 400 });
    }

    const namaTrimmed = nama.trim();

    // Cek nama sudah ada
    const existingNama = await prisma.jurusan.findUnique({ where: { nama: namaTrimmed } });
    if (existingNama) {
      return NextResponse.json({ error: `Jurusan "${namaTrimmed}" sudah ada!` }, { status: 400 });
    }

    // Generate kode otomatis dari singkatan huruf kapital tiap kata
    // Contoh: "Rekayasa Perangkat Lunak" → "RPL"
    let kode = namaTrimmed
      .split(' ')
      .map((w: string) => w[0]?.toUpperCase() || '')
      .join('');

    // Kalau kode sudah ada, tambahkan angka di belakang
    const existingKode = await prisma.jurusan.findUnique({ where: { kode } });
    if (existingKode) {
      let counter = 2;
      while (true) {
        const kodeCandidate = `${kode}${counter}`;
        const conflict = await prisma.jurusan.findUnique({ where: { kode: kodeCandidate } });
        if (!conflict) { kode = kodeCandidate; break; }
        counter++;
      }
    }

    const jurusan = await prisma.jurusan.create({
      data: { nama: namaTrimmed, kode },
    });

    return NextResponse.json(jurusan, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE - Hapus jurusan
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID jurusan wajib diisi!' }, { status: 400 });
    }

    // Cek apakah jurusan masih dipakai oleh kelas
    const kelasYangPakai = await prisma.kelas.findFirst({
      where: { jurusan: { id } },
    });
    if (kelasYangPakai) {
      return NextResponse.json({
        error: `Jurusan ini masih dipakai kelas "${kelasYangPakai.nama}". Hapus kelasnya dulu!`
      }, { status: 400 });
    }

    await prisma.jurusan.delete({ where: { id } });
    return NextResponse.json({ message: 'Jurusan berhasil dihapus!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}