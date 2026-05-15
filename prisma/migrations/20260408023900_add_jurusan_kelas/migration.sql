/*
  Warnings:

  - Added the required column `tipe` to the `nilai` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `absen` ADD COLUMN `jurusan` VARCHAR(191) NULL,
    ADD COLUMN `kelas` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `nilai` ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `tipe` ENUM('UJIAN', 'HARIAN') NOT NULL;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `jenis_kelamin` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `jadwal` (
    `id` VARCHAR(191) NOT NULL,
    `hari` VARCHAR(191) NOT NULL,
    `jamMulai` VARCHAR(191) NOT NULL,
    `jamSelesai` VARCHAR(191) NOT NULL,
    `kelas` VARCHAR(191) NOT NULL,
    `jurusan` VARCHAR(191) NOT NULL,
    `mapel` VARCHAR(191) NOT NULL,
    `ruangan` VARCHAR(191) NULL,
    `guruId` VARCHAR(191) NOT NULL,

    INDEX `Jadwal_guruId_fkey`(`guruId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `jadwal` ADD CONSTRAINT `Jadwal_guruId_fkey` FOREIGN KEY (`guruId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
