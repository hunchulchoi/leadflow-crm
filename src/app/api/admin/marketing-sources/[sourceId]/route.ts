import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { deleteMarketingSource, updateMarketingSource } from "@/features/analytics/save-marketing-source";

const schema = z.object({ media: z.string().trim().min(1).max(80), campaign: z.string().trim().min(1).max(160) });
async function admin(request: Request) {
  if (!hasTrustedOrigin(request)) return { error: NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 }) };
  const actor = await getRequestUser(request);
  if (!actor || actor.role !== "ADMIN") return { error: NextResponse.json({ error: "관리자만 매체 기준정보를 관리할 수 있습니다." }, { status: 403 }) };
  return { actor };
}
export async function PATCH(request: Request, { params }: { params: Promise<{ sourceId: string }> }) {
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  const access = await admin(request); if (access.error) return access.error;
  try { return NextResponse.json(await updateMarketingSource((await params).sourceId, schema.parse(await request.json()), access.actor!)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "기준정보를 수정하지 못했습니다." }, { status: 400 }); }
}
export async function DELETE(request: Request, { params }: { params: Promise<{ sourceId: string }> }) {
  const access = await admin(request); if (access.error) return access.error;
  try { await deleteMarketingSource((await params).sourceId, access.actor!); return new NextResponse(null, { status: 204 }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "기준정보를 삭제하지 못했습니다." }, { status: 400 }); }
}
