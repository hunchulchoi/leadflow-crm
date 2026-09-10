import { NextResponse } from "next/server";
import { z } from "zod";

import { canManageSystem } from "@/features/auth/permissions";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { getRequestUser } from "@/features/auth/request-user";
import { reassignLead } from "@/features/leads/assignment/reassign-lead";

const schema = z.object({ assigneeId: z.string().min(1).max(80), reason: z.string().trim().min(3).max(500) });

export async function POST(request: Request, context: { params: Promise<{ leadId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  const actor = await getRequestUser(request);
  if (!actor || !canManageSystem(actor)) return NextResponse.json({ error: "관리자만 담당자를 변경할 수 있습니다." }, { status: 403 });
  try {
    const { leadId } = await context.params;
    const assignment = await reassignLead({ leadId, ...schema.parse(await request.json()) }, actor);
    return NextResponse.json({ assignmentId: assignment.id }, { status: 201 });
  } catch (error) {
    const message = error instanceof z.ZodError ? "담당자와 변경 사유를 확인해 주세요." : error instanceof Error ? error.message : "담당자를 변경하지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
