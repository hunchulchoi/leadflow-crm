import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { cancelContract, completeContract } from "@/features/contracts/save-contract";
import { prisma } from "@/lib/db";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("COMPLETE"), contractDate: z.string().datetime({ offset: true }), revenue: z.number().int().nonnegative().optional(), contributionMargin: z.number().int().nonnegative().optional() }),
  z.object({ action: z.literal("CANCEL"), reason: z.string().trim().min(1).max(4000) }),
]);

export async function PATCH(request: Request, { params }: { params: Promise<{ contractId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const { contractId } = await params;
  const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { contractOwnerId: true } });
  if (!contract || actor.role !== "ADMIN" && contract.contractOwnerId !== actor.id) return NextResponse.json({ error: "계약을 찾을 수 없습니다." }, { status: 404 });
  try {
    const input = schema.parse(await request.json());
    const result = input.action === "COMPLETE"
      ? await completeContract({ contractId, contractDate: new Date(input.contractDate), revenue: input.revenue, contributionMargin: input.contributionMargin }, actor)
      : await cancelContract({ contractId, reason: input.reason }, actor);
    return NextResponse.json({ id: result.id });
  } catch (error) {
    if (error instanceof z.ZodError) return NextResponse.json({ error: "계약 완료일·금액 또는 취소 사유를 확인해 주세요." }, { status: 400 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "계약을 찾을 수 없습니다." }, { status: 404 });
    return NextResponse.json({ error: "계약 상태를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
