import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);


  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "GURU") {
    redirect("/dashboard/guru");
  }

  if (session.user.role === "SISWA") {
    redirect("/dashboard/siswa");
  }

  return null;
}
