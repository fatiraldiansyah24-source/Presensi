import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role !== 'ADMIN') return false;
  return true;
}

export async function GET() {
  // Add authorization check
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const kelas = await prisma.kelas.findMany({
    include: { waliKelas: { select: { id: true, nama: true } } },
    orderBy: [{ tingkat: 'asc' }, { jurusanNama: 'asc' }, { nomor: 'asc' }],
  });
  return NextResponse.json(kelas);
}

export async function POST(req: NextRequest) {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  try {
    const { tingkat, jurusanNama, nomor, waliKelasId } = await req.json();
    if (!tingkat || !jurusanNama || !nomor) {
      return NextResponse.json({ error: 'Field tidak lengkap' }, { status: 400 });
    }
    
    // Cek apakah jurusan dengan nama ini sudah ada
    const jurusanExists = await prisma.jurusan.findUnique({
      where: { nama: jurusanNama }
    });
    
    if (!jurusanExists) {
      return NextResponse.json({ 
        error: `Jurusan "${jurusanNama}" tidak ditemukan. Silakan tambahkan jurusan terlebih dahulu di tab Jurusan.` 
      }, { status: 400 });
    }

    // Gunakan KODE jurusan untuk nama kelas (bukan nama lengkap)
    const nama = `${tingkat} ${jurusanExists.kode} ${nomor}`;
    
    const kelas = await prisma.kelas.create({
      data: { 
        nama, 
        tingkat, 
        jurusanNama, // Ini tetap nama lengkap untuk relasi database
        nomor: Number(nomor), 
        waliKelasId: waliKelasId || null 
      },
    });
    
    return NextResponse.json(kelas);
  } catch (error: any) {
    console.error('Error creating kelas:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json({ 
        error: 'Kelas dengan tingkat, jurusan, dan nomor ini sudah ada' 
      }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: error.message || 'Gagal menambah kelas' 
    }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  
  try {
    await prisma.kelas.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.code === 'P2003') {
      return NextResponse.json({ error: 'Tidak bisa hapus kelas yang masih memiliki data terkait' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Gagal menghapus kelas' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, waliKelasId } = await req.json();
  const kelas = await prisma.kelas.update({
    where: { id: Number(id) },
    data: { waliKelasId: waliKelasId || null },
  });
  return NextResponse.json(kelas);
}