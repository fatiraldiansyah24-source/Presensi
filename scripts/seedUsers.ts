import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  
  const adminPass = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { nisn: "admin001" },
    update: {},
    create: {
      id: "admin_001",
      nama: "Administrator",
      nisn: "admin001",
      password: adminPass,
      role: "ADMIN",
    },
  });
  console.log("✅ Admin berhasil dibuat! (nisn: admin001, pass: admin123)");

  
  const guruPass = await bcrypt.hash("guru123", 10);
  await prisma.user.upsert({
    where: { nisn: "guru001" },
    update: {},
    create: {
      id: "guru_001",
      nama: "Budi Santoso",
      nisn: "guru001",
      password: guruPass,
      role: "GURU",
    },
  });
  console.log("✅ Guru berhasil dibuat! (nisn: guru001, pass: guru123)");


  const siswaPass = await bcrypt.hash("siswa123", 10);
  await prisma.user.upsert({
    where: { nisn: "siswa001" },
    update: {},
    create: {
      id: "siswa_001",
      nama: "Andi Pratama",
      nisn: "siswa001",
      password: siswaPass,
      role: "SISWA",
      kelas: "X",
      jurusan: "RPL",
    },
  });
  console.log("✅ Siswa berhasil dibuat! (nisn: siswa001, pass: siswa123)");
}

main()
  .catch((err) => {
    console.error("❌ Error:", err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });