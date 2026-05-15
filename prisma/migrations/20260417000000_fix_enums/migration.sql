-- Fix enum absen_status: ALPHA -> ALPA
ALTER TABLE `absen` MODIFY `status` ENUM('HADIR', 'ALPA', 'SAKIT', 'IZIN') NOT NULL;

-- Expand enum nilai_tipe
ALTER TABLE `nilai` MODIFY `tipe` ENUM('UTS', 'UAS', 'HARIAN', 'TUGAS', 'PRAKTIK', 'UJIAN') NOT NULL;

-- Update existing data if any ALPHA to ALPA
UPDATE `absen` SET `status` = 'ALPA' WHERE `status` = 'ALPHA';
