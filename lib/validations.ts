/**
 * Validation utilities untuk aplikasi absen nilai
 */

// Validate NISN format (harus 10 digit angka)
export const validateNISN = (nisn: string): boolean => {
  return /^\d{10}$/.test(nisn);
};

// Validate nilai range (0-100)
export const validateNilai = (nilai: number): boolean => {
  return nilai >= 0 && nilai <= 100;
};

// Validate tanggal absen (tidak boleh masa depan)
export const validateAbsenDate = (tanggal: Date): boolean => {
  const today = new Date();
  today.setHours(23, 59, 59, 999); // Set ke akhir hari
  return tanggal <= today;
};

// Validate nama (minimal 3 karakter, hanya huruf dan spasi)
export const validateNama = (nama: string): boolean => {
  return nama.length >= 3 && /^[a-zA-Z\s.,]+$/.test(nama);
};

// Validate password (minimal 6 karakter)
export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

// Validate kelas format (contoh: X, XI, XII)
export const validateTingkat = (tingkat: string): boolean => {
  return ["X", "XI", "XII"].includes(tingkat);
};

// Validate jam format (HH:MM)
export const validateJamFormat = (jam: string): boolean => {
  return /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(jam);
};

// Validate hari
export const validateHari = (hari: string): boolean => {
  const validHari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  return validHari.includes(hari);
};

// Validate status absen
export const validateAbsenStatus = (status: string): boolean => {
  return ["HADIR", "ALPA", "SAKIT", "IZIN"].includes(status);
};

// Validate tipe nilai
export const validateNilaiTipe = (tipe: string): boolean => {
  return ["UTS", "UAS", "HARIAN", "TUGAS", "PRAKTIK", "UJIAN"].includes(tipe);
};

// Validate role
export const validateRole = (role: string): boolean => {
  return ["GURU", "SISWA", "ADMIN"].includes(role);
};

// Format error message
export const formatValidationError = (field: string, message: string): string => {
  return `${field}: ${message}`;
};

// Sanitize input (remove dangerous characters)
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, "");
};
