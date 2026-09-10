import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { canManageSystem } from "@/features/auth/permissions";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { getRequestUser } from "@/features/auth/request-user";
import { updateManagedUser, UserManagementError } from "@/features/users/manage-user";

const schema = z.object({ isActive: z.boolean().optional(), isWorking: z.boolean().optional(), password: z.string().min(12).max(256).optional(), role: z.nativeEnum(Role).optional() }).refine((value) => Object.keys(value).length > 0, { message: "변경할 값이 필요합니다." });

export async function PATCH(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  const actor = await getRequestUser(request);
  if (!actor || !canManageSystem(actor)) return NextResponse.json({ error: "관리자만 사용자를 관리할 수 있습니다." }, { status: 403 });
  try {
    return NextResponse.json(await updateManagedUser((await params).userId, schema.parse(await request.json()), actor));
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "변경할 계정 정보를 확인해 주세요." }, { status: 400 });
    if (error instanceof UserManagementError) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ error: "사용자 정보를 변경하지 못했습니다." }, { status: 500 });
  }
}
