import { NextResponse } from "next/server";
import { z } from "zod";

import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { createLead } from "@/features/leads/create-lead";
import { createLeadSchema } from "@/features/leads/schemas";
import { listVisibleLeadPage } from "@/features/leads/queries";

function integer(value: string | null, fallback: number) { const number = Number(value); return Number.isInteger(number) ? number : fallback; }

export async function GET(request: Request) {
  const user = await getRequestUser(request);
  if (!user) return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const result = await listVisibleLeadPage({ query: searchParams.get("q")?.slice(0, 100), status: searchParams.get("status") ?? undefined, vehicle: searchParams.get("vehicle")?.slice(0, 100), media: searchParams.get("media")?.slice(0, 100), assignee: searchParams.get("assignee")?.slice(0, 100), sort: searchParams.get("sort") ?? undefined, desc: searchParams.get("desc") !== "false", page: integer(searchParams.get("page"), 0), pageSize: integer(searchParams.get("pageSize"), 25) }, user);
  return NextResponse.json(result);
}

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
