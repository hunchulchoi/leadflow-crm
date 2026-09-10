import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { canManageSystem } from "@/features/auth/permissions";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { getRequestUser } from "@/features/auth/request-user";
import { createManagedUser, isUniqueEmailError } from "@/features/users/manage-user";

const schema = z.object({ email: z.string().trim().email().max(320), name: z.string().trim().min(1).max(80), password: z.string().min(12).max(256), role: z.nativeEnum(Role) });

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  const actor = await getRequestUser(request);
  if (!actor || !canManageSystem(actor)) return NextResponse.json({ error: "관리자만 사용자를 관리할 수 있습니다." }, { status: 403 });
  try {
    return NextResponse.json(await createManagedUser(schema.parse(await request.json()), actor), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "계정 정보를 확인해 주세요." }, { status: 400 });
    if (isUniqueEmailError(error)) return NextResponse.json({ error: "이미 등록된 이메일입니다." }, { status: 409 });
    return NextResponse.json({ error: "사용자를 생성하지 못했습니다." }, { status: 500 });
  }
}
