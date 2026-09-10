import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { canManageSystem } from "@/features/auth/permissions";
import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

const schema = z.object({ defaultRepLimit: z.number().int().min(1).max(100) });

export async function PATCH(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  if (!canManageSystem(actor)) return NextResponse.json({ error: "관리자만 설정을 변경할 수 있습니다." }, { status: 403 });
  try {
    const input = schema.parse(await request.json());
    const setting = await prisma.$transaction(async (tx) => {
      const before = await tx.systemSetting.findUnique({ where: { key: "daily_pick_limit" }, select: { value: true } });
      const saved = await tx.systemSetting.upsert({ where: { key: "daily_pick_limit" }, create: { key: "daily_pick_limit", value: input, description: "영업사원 일일 오픈DB Pick 최대 한도", createdById: actor.id, updatedById: actor.id }, update: { value: input, updatedById: actor.id } });
      await appendAudit(tx, { actorId: actor.id, entityType: "SystemSetting", entityId: saved.id, action: "UPDATE", summary: "오픈DB 일일 Pick 한도 변경", before: before?.value, after: input });
      return saved;
    });
    return NextResponse.json({ defaultRepLimit: input.defaultRepLimit, updatedAt: setting.updatedAt });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "한도는 1~100 사이의 정수로 입력해 주세요." }, { status: 400 });
    return NextResponse.json({ error: "설정을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
