import { NextResponse } from "next/server";
import { z } from "zod";

import { createSessionToken, verifyPassword } from "@/features/auth/session";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { prisma } from "@/lib/db";

const credentialsSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(256) });

export async function POST(request: Request) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ error: "Authentication is not configured" }, { status: 503 });
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  try {
    const credentials = credentialsSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: credentials.email.toLowerCase() } });
    if (!user || !user.isActive || !(await verifyPassword(credentials.password, user.passwordHash))) {
      return NextResponse.json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." }, { status: 401 });
    }
    const response = NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } });
    response.cookies.set({ name: "leadflow_session", value: createSessionToken(user, secret), httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 12 * 60 * 60 });
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "이메일과 비밀번호를 확인해 주세요." }, { status: 400 });
    throw error;
  }
}
