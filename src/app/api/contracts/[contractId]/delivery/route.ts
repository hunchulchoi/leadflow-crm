import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRequestUser } from "@/features/auth/request-user";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { correctCompletedDelivery, saveDelivery, DeliveryConflictError } from "@/features/contracts/save-delivery";
const schema = z.object({ completedDate: z.string().datetime({ offset: true }) });
export async function POST(request: Request, { params }: { params: Promise<{ contractId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  let input: z.infer<typeof schema>;
  try { input = schema.parse(await request.json()); }
  catch { return NextResponse.json({ error: "출고 완료일을 확인해 주세요." }, { status: 400 }); }
  try {
    const { contractId } = await params;
    const result = await saveDelivery({ contractId, completedDate: new Date(input.completedDate) }, actor);
    return NextResponse.json({ id: result.id });
  } catch (error) {
    if (error instanceof DeliveryConflictError) return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "계약을 찾을 수 없습니다." }, { status: 404 });
    return NextResponse.json({ error: "출고를 저장하지 못했습니다." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ contractId: string }> }) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  let input: z.infer<typeof schema>;
  try { input = schema.parse(await request.json()); } catch { return NextResponse.json({ error: "출고 완료일을 확인해 주세요." }, { status: 400 }); }
  try { return NextResponse.json(await correctCompletedDelivery({ contractId: (await params).contractId, completedDate: new Date(input.completedDate) }, actor)); }
  catch (error) { if (error instanceof DeliveryConflictError) return NextResponse.json({ error: error.message }, { status: 403 }); if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "출고를 찾을 수 없습니다." }, { status: 404 }); return NextResponse.json({ error: "출고일을 정정하지 못했습니다." }, { status: 500 }); }
}
