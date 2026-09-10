import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { createLead } from "@/features/leads/create-lead";
import { createLeadSchema } from "@/features/leads/schemas";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });

  try {
    const result = await createLead(createLeadSchema.parse(await request.json()), user);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const message = error instanceof z.ZodError ? "입력값을 확인해 주세요." : "리드를 등록하지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
