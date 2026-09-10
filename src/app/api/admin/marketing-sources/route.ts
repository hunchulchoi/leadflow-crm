import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin, isJsonRequest } from "@/features/auth/request-origin";
import { saveMarketingSource } from "@/features/analytics/save-marketing-source";

const schema = z.object({ media: z.string().trim().min(1).max(80), campaign: z.string().trim().min(1).max(160) });

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  if (!isJsonRequest(request)) return NextResponse.json({ error: "JSON 요청만 허용됩니다." }, { status: 415 });
  const actor = await getRequestUser(request);
  if (!actor || actor.role !== "ADMIN") return NextResponse.json({ error: "관리자만 매체 기준정보를 관리할 수 있습니다." }, { status: 403 });
  try { return NextResponse.json(await saveMarketingSource(schema.parse(await request.json()), actor)); }
  catch { return NextResponse.json({ error: "매체와 캠페인명을 확인해 주세요." }, { status: 400 }); }
}
