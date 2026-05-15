import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    console.log("🔐 Middleware check:", {
      path,
      role: token?.role,
      nama: token?.nama,
    });

    // Root dashboard - redirect based on role
    if (path === "/dashboard") {
      if (token?.role === "GURU") {
        return NextResponse.redirect(new URL("/dashboard/guru", req.url));
      } else if (token?.role === "SISWA") {
        return NextResponse.redirect(new URL("/dashboard/siswa", req.url));
      } else if (token?.role === "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard/admin", req.url));
      }
    }

    // Protect /dashboard/admin - only ADMIN
    if (path.startsWith("/dashboard/admin")) {
      if (token?.role !== "ADMIN") {
        console.log("❌ Access denied to /dashboard/admin");
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      console.log("✅ ADMIN access granted to:", path);
    }

    // Protect /dashboard/guru - only GURU
    if (path.startsWith("/dashboard/guru")) {
      if (token?.role !== "GURU") {
        console.log("❌ Access denied to /dashboard/guru");
        return NextResponse.redirect(new URL("/dashboard/siswa", req.url));
      }
      console.log("✅ GURU access granted to:", path);
    }

    // Protect /dashboard/siswa - only SISWA
    if (path.startsWith("/dashboard/siswa")) {
      if (token?.role !== "SISWA") {
        console.log("❌ Access denied to /dashboard/siswa");
        return NextResponse.redirect(new URL("/dashboard/guru", req.url));
      }
      console.log("✅ SISWA access granted to:", path);
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        const isAuth = !!token;
        console.log("🔑 Auth check:", isAuth ? "Authorized" : "Not authorized");
        return isAuth;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*"],
};