import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { verifySessionToken } from "@/features/auth/session";
import { prisma } from "@/lib/db";

export async function getCurrentUser() {
  const secret = process.env.AUTH_SECRET;
  const token = (await cookies()).get("leadflow_session")?.value;
  if (!secret || !token) return null;
  const session = verifySessionToken(token, secret);
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { id: true, email: true, name: true, role: true, isActive: true, sessionVersion: true } });
  return user?.isActive && user.sessionVersion === session.sessionVersion ? user : null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
