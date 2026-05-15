import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {

  const jurusanData = [
    { nama: 'TJKT',       kode: 'TJKT' },
    { nama: 'Kecantikan', kode: 'KCN'  },
    { nama: 'Kimia',      kode: 'KIM'  },
    { nama: 'Kuliner',    kode: 'KUL'  },
    { nama: 'DPB',        kode: 'DPB'  },
  ];

  for (const j of jurusanData) {
    await prisma.jurusan.upsert({
      where: { nama: j.nama },
      update: {},
      create: j,
    });
  }
  console.log('✅ Jurusan seeded');

  
  const kelasData = [
    { tingkat: 'X',   jurusanNama: 'TJKT', nomor: 1 },
    { tingkat: 'X',   jurusanNama: 'TJKT', nomor: 2 },
    { tingkat: 'XI',  jurusanNama: 'TJKT', nomor: 1 },
    { tingkat: 'XI',  jurusanNama: 'TJKT', nomor: 2 },
    { tingkat: 'XII', jurusanNama: 'TJKT', nomor: 1 },
    { tingkat: 'XII', jurusanNama: 'TJKT', nomor: 2 },
  ];

  for (const k of kelasData) {
    const nama = `${k.tingkat} ${k.jurusanNama} ${k.nomor}`;
    await prisma.kelas.upsert({
      where: { tingkat_jurusanNama_nomor: { tingkat: k.tingkat, jurusanNama: k.jurusanNama, nomor: k.nomor } },
      update: {},
      create: { ...k, nama },
    });
  }
  console.log('✅ Kelas seeded');


  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { nisn: null as any },  
    update: {},
    create: {
      id: randomUUID(),
      nama: 'Administrator',
      password: hashedPassword,
      role: 'ADMIN',
    },
  }).catch(async () => {
    
    const existing = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    if (!existing) {
      await prisma.user.create({
        data: {
          id: randomUUID(),
          nama: 'Administrator',
          password: hashedPassword,
          role: 'ADMIN',
        },
      });
    }
  });
  console.log('✅ Admin user seeded (password: admin123)');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());