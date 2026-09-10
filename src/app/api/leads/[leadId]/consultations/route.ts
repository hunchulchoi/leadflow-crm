import { ConsultationType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { canViewLead } from "@/features/auth/permissions";
import { addConsultationEvent, ConsultationConflictError } from "@/features/consultations/add-event";
import { prisma } from "@/lib/db";

const schema = z.object({
  type: z.nativeEnum(ConsultationType),
  expectedVersion: z.number().int().positive(),
  memo: z.string().trim().max(4000).optional(),
  nextActionAt: z.string().datetime({ offset: true }).optional(),
}).refine((value) => value.type !== "CALLBACK_SCHEDULED" || !!value.nextActionAt, { message: "재통화 예약 시간을 입력해 주세요." });

export async function POST(request: Request, { params }: { params: Promise<{ leadId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const { leadId } = await params;
  const lead = await prisma.lead.findUnique({ where: { id: leadId }, select: { assignedUserId: true } });
  if (!lead || !canViewLead(actor, lead)) return NextResponse.json({ error: "리드를 찾을 수 없습니다." }, { status: 404 });
  let input: z.infer<typeof schema>;
  try { input = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "상담 종류·예약 시간·입력 내용을 확인해 주세요." }, { status: 400 }); }
  try {
    const event = await addConsultationEvent({ ...input, leadId, nextActionAt: input.nextActionAt ? new Date(input.nextActionAt) : undefined }, actor);
    return NextResponse.json({ id: event.id }, { status: 201 });
  } catch (error) {
    if (error instanceof ConsultationConflictError) return NextResponse.json({ error: error.message }, { status: 409 });
    return NextResponse.json({ error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
