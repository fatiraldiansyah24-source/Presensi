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
  
  const jurusan = await prisma.jurusan.findMany({ orderBy: { nama: 'asc' } });
  return NextResponse.json(jurusan);
}

export async function POST(req: NextRequest) {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  try {
    const { nama, kode } = await req.json();
    
    if (!nama || !kode) {
      return NextResponse.json({ error: 'Nama dan kode wajib diisi' }, { status: 400 });
    }
    
    // Cek apakah kode sudah ada
    const existingKode = await prisma.jurusan.findUnique({
      where: { kode }
    });
    
    if (existingKode) {
      return NextResponse.json({ 
        error: `Kode jurusan "${kode}" sudah digunakan` 
      }, { status: 400 });
    }
    
    // Cek apakah nama sudah ada
    const existingNama = await prisma.jurusan.findUnique({
      where: { nama }
    });
    
    if (existingNama) {
      return NextResponse.json({ 
        error: `Nama jurusan "${nama}" sudah digunakan` 
      }, { status: 400 });
    }
    
    const jurusan = await prisma.jurusan.create({ 
      data: { nama, kode } 
    });
    
    return NextResponse.json(jurusan);
  } catch (error: any) {
    console.error('Error creating jurusan:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json({ 
        error: 'Jurusan dengan kode atau nama ini sudah ada' 
      }, { status: 400 });
    }
    
    return NextResponse.json({ 
      error: error.message || 'Gagal menambah jurusan' 
    }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!await checkAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await req.json();
  
  try {
    await prisma.jurusan.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.code === 'P2003') {
      return NextResponse.json({ error: 'Tidak bisa hapus jurusan yang masih digunakan oleh kelas' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Gagal menghapus jurusan' }, { status: 500 });
  }
}