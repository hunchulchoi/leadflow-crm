import { NextResponse } from "next/server";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { deleteAdSpend } from "@/features/analytics/save-ad-spend";

async function admin(request: Request) {
  if (!hasTrustedOrigin(request)) return { error: NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 }) };
  const actor = await getRequestUser(request);
  if (!actor || actor.role !== "ADMIN") return { error: NextResponse.json({ error: "관리자만 광고비를 관리할 수 있습니다." }, { status: 403 }) };
  return { actor };
}

export async function DELETE(request: Request, { params }: { params: Promise<{ spendId: string }> }) {
  const access = await admin(request);
  if (access.error) return access.error;
  try {
    await deleteAdSpend((await params).spendId, access.actor!);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "광고비를 삭제하지 못했습니다." }, { status: 400 });
  }
}
