import { NextResponse } from "next/server";
import { hasTrustedOrigin } from "@/features/auth/request-origin";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ name: "leadflow_session", value: "", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
  return response;
}
