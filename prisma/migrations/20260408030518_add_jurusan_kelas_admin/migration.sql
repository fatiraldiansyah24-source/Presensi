-- AlterTable
ALTER TABLE `user` MODIFY `role` ENUM('GURU', 'SISWA', 'ADMIN') NOT NULL;

-- CreateTable
CREATE TABLE `jurusan` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `kode` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `jurusan_nama_key`(`nama`),
    UNIQUE INDEX `jurusan_kode_key`(`kode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kelas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `tingkat` VARCHAR(191) NOT NULL,
    `jurusanNama` VARCHAR(191) NOT NULL,
    `nomor` INTEGER NOT NULL,
    `waliKelasId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `kelas_tingkat_jurusanNama_nomor_key`(`tingkat`, `jurusanNama`, `nomor`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `kelas` ADD CONSTRAINT `kelas_waliKelasId_fkey` FOREIGN KEY (`waliKelasId`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kelas` ADD CONSTRAINT `kelas_jurusanNama_fkey` FOREIGN KEY (`jurusanNama`) REFERENCES `jurusan`(`nama`) ON DELETE RESTRICT ON UPDATE CASCADE;
