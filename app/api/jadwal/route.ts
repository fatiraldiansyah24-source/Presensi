import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// Disable caching for this route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface JadwalCreateInput {
  guruId: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kelas: string;
  jurusan: string;
  mapel: string;
  ruangan?: string;
}

interface JadwalUpdateInput {
  id: string;
  hari?: string;
  jamMulai?: string;
  jamSelesai?: string;
  kelas?: string;
  jurusan?: string;
  mapel?: string;
  ruangan?: string;
}

// GET - Ambil jadwal guru
export async function GET(req: NextRequest) {
  try {
    // Add authorization check
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const guruId = searchParams.get("guruId");
    const hari = searchParams.get("hari");
    const kelas = searchParams.get("kelas");
    const jurusan = searchParams.get("jurusan");

    const where: any = {};

    if (guruId) where.guruId = guruId;
    if (hari) where.hari = hari;
    if (jurusan) where.jurusan = jurusan;
    
    // Handle kelas filter - support both "X" and "X RPL 1" format
    if (kelas) {
      // If kelas is just tingkat (X, XI, XII), match both "X" and "X RPL 1" format
      if (kelas.length <= 3) {
        // Match tingkat only: "X", "XI", "XII"
        where.OR = [
          { kelas: kelas }, // Exact match "X"
          { kelas: { startsWith: `${kelas} ` } } // Match "X RPL 1", "X TKJ 2", etc
        ];
      } else {
        // Exact match for full kelas like "X RPL 1"
        where.kelas = kelas;
      }
    }

    const jadwalList = await prisma.jadwal.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            nama: true,
            role: true,
          },
        },
      },
      orderBy: [
        { hari: "asc" },
        { jamMulai: "asc" },
      ],
    });

    // Transform data to include guru name
    const transformedJadwal = jadwalList.map((jadwal) => ({
      id: jadwal.id,
      hari: jadwal.hari,
      jamMulai: jadwal.jamMulai,
      jamSelesai: jadwal.jamSelesai,
      kelas: jadwal.kelas,
      jurusan: jadwal.jurusan,
      mapel: jadwal.mapel,
      ruangan: jadwal.ruangan,
      guru: jadwal.user?.nama || "Guru",
      guruId: jadwal.guruId,
    }));

    // Return response with cache-busting headers
    const response = NextResponse.json(transformedJadwal);
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
  } catch (error: any) {
    console.error("Error GET /api/jadwal:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data jadwal", error: error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah jadwal baru
export async function POST(req: NextRequest) {
  try {
    // Add authorization check
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "GURU") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: JadwalCreateInput = await req.json();
    const { guruId, hari, jamMulai, jamSelesai, kelas, jurusan, mapel, ruangan } = body;

    // Verify user can only create jadwal for themselves
    if (guruId !== session.user.id) {
      return NextResponse.json({ error: "Tidak bisa membuat jadwal untuk guru lain" }, { status: 403 });
    }

    // Validasi input
    if (!guruId || !hari || !jamMulai || !jamSelesai || !kelas || !jurusan || !mapel) {
      return NextResponse.json(
        { message: "Semua field wajib diisi kecuali ruangan!" },
        { status: 400 }
      );
    }

    // Cek bentrok jadwal - ambil semua jadwal di hari yang sama untuk guru ini
    const jadwalHariIni = await prisma.jadwal.findMany({
      where: {
        guruId,
        hari,
      },
    });

    // Convert time to minutes for proper comparison
    const timeToMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const newStart = timeToMinutes(jamMulai);
    const newEnd = timeToMinutes(jamSelesai);

    // Cek bentrok dengan proper time comparison
    const bentrok = jadwalHariIni.find((j) => {
      const existingStart = timeToMinutes(j.jamMulai);
      const existingEnd = timeToMinutes(j.jamSelesai);
      
      return (
        (newStart >= existingStart && newStart < existingEnd) ||
        (newEnd > existingStart && newEnd <= existingEnd) ||
        (newStart <= existingStart && newEnd >= existingEnd)
      );
    });

    if (bentrok) {
      return NextResponse.json(
        { 
          message: `Jadwal bentrok dengan ${bentrok.mapel} di jam ${bentrok.jamMulai}-${bentrok.jamSelesai}`,
        },
        { status: 409 }
      );
    }

    // Generate ID unik
    const jadwalId = `jadwal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Simpan jadwal baru
    const newJadwal = await prisma.jadwal.create({
      data: {
        id: jadwalId,
        guruId,
        hari,
        jamMulai,
        jamSelesai,
        kelas,
        jurusan,
        mapel,
        ruangan: ruangan || "-",
      },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Jadwal berhasil ditambahkan!",
        data: newJadwal,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error POST /api/jadwal:", error);
    return NextResponse.json(
      { message: "Gagal menambahkan jadwal", error: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update jadwal
export async function PUT(req: NextRequest) {
  try {
    const body: JadwalUpdateInput = await req.json();
    const { id, hari, jamMulai, jamSelesai, kelas, jurusan, mapel, ruangan } = body;

    if (!id) {
      return NextResponse.json(
        { message: "ID jadwal harus diisi" },
        { status: 400 }
      );
    }

    // Cek apakah jadwal ada
    const jadwal = await prisma.jadwal.findUnique({
      where: { id },
    });

    if (!jadwal) {
      return NextResponse.json(
        { message: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    // Update jadwal
    const updatedJadwal = await prisma.jadwal.update({
      where: { id },
      data: {
        hari: hari || jadwal.hari,
        jamMulai: jamMulai || jadwal.jamMulai,
        jamSelesai: jamSelesai || jadwal.jamSelesai,
        kelas: kelas || jadwal.kelas,
        jurusan: jurusan || jadwal.jurusan,
        mapel: mapel || jadwal.mapel,
        ruangan: ruangan !== undefined ? ruangan : jadwal.ruangan,
      },
      include: {
        user: {
          select: {
            id: true,
            nama: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Jadwal berhasil diupdate!",
      data: updatedJadwal,
    });
  } catch (error: any) {
    console.error("Error PUT /api/jadwal:", error);
    return NextResponse.json(
      { message: "Gagal mengupdate jadwal", error: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus jadwal
export async function DELETE(req: NextRequest) {
  console.log('\n========================================');
  console.log('🗑️ DELETE JADWAL REQUEST RECEIVED');
  console.log('========================================');
  
  try {
    // Add authorization check
    const session = await getServerSession(authOptions);
    
    console.log('👤 Session Check:', {
      hasSession: !!session,
      userId: session?.user?.id || 'NO ID',
      userName: session?.user?.nama || 'NO NAME',
      userRole: session?.user?.role || 'NO ROLE',
    });
    
    if (!session || session.user?.role !== "GURU") {
      console.log('❌ AUTHORIZATION FAILED - Not authenticated or not GURU');
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    console.log('📝 Request Details:', {
      jadwalId: id,
      requestUrl: req.url,
      method: req.method,
    });

    if (!id) {
      console.log('❌ VALIDATION FAILED - No ID provided');
      return NextResponse.json(
        { message: "ID jadwal harus diisi" },
        { status: 400 }
      );
    }

    // Cek apakah jadwal ada
    console.log('🔍 Searching for jadwal in database...');
    const jadwal = await prisma.jadwal.findUnique({
      where: { id },
    });

    console.log('📋 Database Query Result:', jadwal ? {
      id: jadwal.id,
      mapel: jadwal.mapel,
      kelas: jadwal.kelas,
      hari: jadwal.hari,
      guruId: jadwal.guruId,
      jamMulai: jadwal.jamMulai,
      jamSelesai: jadwal.jamSelesai,
    } : 'NOT FOUND');

    if (!jadwal) {
      console.log('❌ JADWAL NOT FOUND in database');
      return NextResponse.json(
        { message: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }

    // Verify user can only delete their own jadwal
    console.log('🔐 Authorization Check:', {
      jadwalGuruId: jadwal.guruId,
      sessionUserId: session.user.id,
      match: jadwal.guruId === session.user.id,
    });
    
    if (jadwal.guruId !== session.user.id) {
      console.log('❌ AUTHORIZATION FAILED - User cannot delete other guru jadwal');
      return NextResponse.json({ error: "Tidak bisa menghapus jadwal guru lain" }, { status: 403 });
    }

    // Hapus jadwal
    console.log('🗑️ Attempting to DELETE from database...');
    const deletedJadwal = await prisma.jadwal.delete({
      where: { id },
    });

    console.log('✅ DELETE SUCCESSFUL!', {
      deletedId: deletedJadwal.id,
      deletedMapel: deletedJadwal.mapel,
      deletedKelas: deletedJadwal.kelas,
      timestamp: new Date().toISOString(),
    });

    // Verify deletion
    const verifyDeleted = await prisma.jadwal.findUnique({
      where: { id },
    });
    
    console.log('🔍 Verification Check:', {
      stillExists: !!verifyDeleted,
      message: verifyDeleted ? '⚠️ WARNING: Jadwal still exists!' : '✅ Confirmed deleted',
    });

    // Return response with cache-busting headers
    const response = NextResponse.json({
      success: true,
      message: "Jadwal berhasil dihapus!",
      deletedId: id,
      deletedData: {
        mapel: jadwal.mapel,
        kelas: jadwal.kelas,
        hari: jadwal.hari,
      },
      timestamp: new Date().toISOString()
    });

    // Add headers to prevent caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    console.log('📤 Sending success response');
    console.log('========================================\n');

    return response;
  } catch (error: any) {
    console.error('\n❌❌❌ ERROR DELETE /api/jadwal ❌❌❌');
    console.error('Error Type:', error.constructor.name);
    console.error('Error Message:', error.message);
    console.error('Error Stack:', error.stack);
    console.error('========================================\n');
    
    return NextResponse.json(
      { 
        success: false,
        message: "Gagal menghapus jadwal", 
        error: error.message,
        errorType: error.constructor.name,
      },
      { status: 500 }
    );
  }
}