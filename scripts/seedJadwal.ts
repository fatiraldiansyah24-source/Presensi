import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const guru = await prisma.user.findFirst({
    where: { role: "GURU" },
  });

  if (!guru) {
    console.log("❌ Tidak ada user dengan role GURU, buat dulu di tabel User!");
    return;
  }

  await prisma.jadwal.createMany({
    data: [
      {
        id: `jadwal_${Date.now()}_1`,
        hari: "Senin",
        jamMulai: "07:00",
        jamSelesai: "08:30",
        kelas: "X",
        jurusan: "RPL",
        mapel: "Matematika",
        ruangan: "Lab 1",
        guruId: guru.id,
      },
      {
        id: `jadwal_${Date.now()}_2`,
        hari: "Selasa",
        jamMulai: "09:00",
        jamSelesai: "10:30",
        kelas: "XI",
        jurusan: "TKJ",
        mapel: "Bahasa Inggris",
        ruangan: "Ruang 2",
        guruId: guru.id,
      },
    ],
  });

  console.log("✅ Jadwal dummy berhasil ditambahkan!");
}

main()
  .catch((err) => {
    console.error("❌ Gagal menjalankan seed:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });