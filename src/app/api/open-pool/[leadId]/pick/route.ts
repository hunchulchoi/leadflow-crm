import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { pickOpenLead } from "@/features/open-pool/pick";

import { getDailyPickLimit } from "@/features/open-pool/quota";

export async function POST(request: Request, context: { params: Promise<{ leadId: string }> }) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  }
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const { leadId } = await context.params;
  try {
    const result = await pickOpenLead(leadId, actor, await getDailyPickLimit());
    const status = result.status === "PICKED" ? 200 : result.status === "LIMIT_REACHED" ? 429 : 409;
    return NextResponse.json(result, { status });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "리드를 찾을 수 없습니다." }, { status: 404 });
    }
    return NextResponse.json({ error: "획득하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}
