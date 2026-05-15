// next-auth.d.ts
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      nama: string;
      nisn: string;
      role: "GURU" | "SISWA" | "ADMIN";
      kelas: string | null;
      jurusan: string | null;
      jenisKelamin: "L" | "P" | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    nama: string;
    nisn: string;
    role: "GURU" | "SISWA" | "ADMIN";
    kelas: string | null;
    jurusan: string | null;
    jenisKelamin: "L" | "P" | null;
  }
}