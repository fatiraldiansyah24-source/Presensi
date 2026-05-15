import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    console.log("🔐 Verify password - Session:", session?.user?.id);

    if (!session?.user?.id) {
      console.log("❌ No session");
      return NextResponse.json({ valid: false }, { status: 401 });
    }

    const body = await req.json();
    const { password } = body;

    console.log("📥 Password received:", !!password);

    if (!password) {
      console.log("❌ No password provided");
      return NextResponse.json({ valid: false }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    console.log("👤 User found:", !!user);

    if (!user) {
      console.log("❌ User not found");
      return NextResponse.json({ valid: false }, { status: 404 });
    }

    const valid = await bcrypt.compare(password, user.password);

    console.log("✅ Password valid:", valid);

    return NextResponse.json({ valid });
  } catch (error) {
    console.error("💥 Error in verify-password:", error);
    return NextResponse.json({ valid: false }, { status: 500 });
  }
}