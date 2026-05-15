import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Session } from "next-auth";
import { JWT } from "next-auth/jwt";

export const authOptions = {
  // Don't use adapter with JWT strategy - they're incompatible
  // adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt" as const,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        nisn: { label: "NISN", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.nisn || !credentials?.password) {
          throw new Error("NISN dan Password wajib diisi");
        }

        const user = await prisma.user.findUnique({
          where: { nisn: credentials.nisn },
        });

        if (!user) throw new Error("User tidak ditemukan");

        const validPassword = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!validPassword) throw new Error("Password salah");

        // ✅ Return SEMUA data yang dibutuhkan
        return {
          id: user.id,
          nama: user.nama,
          nisn: user.nisn,
          role: user.role,
          kelas: user.kelas,
          jurusan: user.jurusan,
          jenisKelamin: user.jenis_kelamin,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: { token: JWT; user: any }) {
      // ✅ Saat login, simpan SEMUA data user ke token
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.nama = user.nama;
        token.nisn = user.nisn;
        token.kelas = user.kelas;
        token.jurusan = user.jurusan;
        token.jenisKelamin = user.jenisKelamin;
        
        console.log("✅ JWT created for:", {
          nama: user.nama,
          role: user.role,
          kelas: user.kelas,
          jurusan: user.jurusan,
        });
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      // ✅ Transfer SEMUA data dari token ke session
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.nama = token.nama as string;
        session.user.nisn = token.nisn as string;
        session.user.role = token.role as "GURU" | "SISWA" | "ADMIN";
        session.user.kelas = token.kelas as string;
        session.user.jurusan = token.jurusan as string;
        session.user.jenisKelamin = token.jenisKelamin as "L" | "P";
        
        console.log("✅ Session created for:", {
          nama: session.user.nama,
          role: session.user.role,
          kelas: session.user.kelas,
        });
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };