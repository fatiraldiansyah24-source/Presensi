/**
 * Script untuk run migration manual
 * Run dengan: npx ts-node scripts/runMigration.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting migration...');
  
  try {
    // Update existing ALPHA to ALPA
    console.log('📝 Updating ALPHA to ALPA...');
    await prisma.$executeRaw`UPDATE absen SET status = 'ALPA' WHERE status = 'ALPHA'`;
    console.log('✅ Updated absen status');
    
    // Update existing UJIAN/HARIAN to new types if needed
    console.log('📝 Checking nilai types...');
    const nilaiCount = await prisma.nilai.count();
    console.log(`✅ Found ${nilaiCount} nilai records`);
    
    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
