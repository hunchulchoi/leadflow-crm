import { ContractStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { canViewLead } from "@/features/auth/permissions";
import { saveContract } from "@/features/contracts/save-contract";
import { prisma } from "@/lib/db";

const amount = z.number().int().nonnegative().optional();
const schema = z.object({ status: z.enum([ContractStatus.IN_PROGRESS, ContractStatus.COMPLETED]), contractDate: z.string().datetime({ offset: true }).optional(), contractAmount: amount, revenue: amount, contributionMargin: amount }).refine((value) => value.status !== ContractStatus.COMPLETED || !!value.contractDate, { message: "계약 완료일을 입력해 주세요." });

export async function POST(request: Request, { params }: { params: Promise<{ leadId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const { leadId } = await params;
  const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { assignedUserId: true } });
  if (!lead || !canViewLead(actor, lead)) return NextResponse.json({ error: "리드를 찾을 수 없습니다." }, { status: 404 });
  try {
    const input = schema.parse(await request.json());
    const contract = await saveContract({ leadId, ownerId: actor.id, ...input, contractDate: input.contractDate ? new Date(input.contractDate) : undefined }, actor);
    return NextResponse.json({ id: contract.id }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof Error && error.message.includes("입력")) return NextResponse.json({ error: "계약 상태·완료일·금액을 확인해 주세요." }, { status: 400 });
    return NextResponse.json({ error: "계약을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
