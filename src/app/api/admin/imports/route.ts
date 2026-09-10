import { NextResponse } from "next/server";
import { z } from "zod";

import { canManageSystem } from "@/features/auth/permissions";
import { hasTrustedOrigin } from "@/features/auth/request-origin";
import { getRequestUser } from "@/features/auth/request-user";
import { minioStorage, runCsvImport } from "@/features/leads/import/run-import";

const mappingSchema = z.object({ customerName: z.string().min(1).max(100), phone: z.string().min(1).max(100), carModel: z.string().min(1).max(100), media: z.string().min(1).max(100), externalId: z.string().min(1).max(100).optional() });
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const actor = await getRequestUser(request);
  if (!actor || !canManageSystem(actor)) return NextResponse.json({ error: "관리자만 CSV를 등록할 수 있습니다." }, { status: 403 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".csv") || file.size === 0 || file.size > MAX_FILE_BYTES) return NextResponse.json({ error: "10MB 이하의 CSV 파일을 선택해 주세요." }, { status: 400 });
    const mapping = mappingSchema.parse(JSON.parse(String(form.get("mapping") ?? "{}")));
    const result = await runCsvImport({ fileName: file.name, content: await file.text(), mapping, actor, storage: minioStorage() });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: "CSV 열 매핑을 확인해 주세요." }, { status: 400 });
    return NextResponse.json({ error: "CSV를 등록하지 못했습니다. MinIO 연결과 파일 내용을 확인해 주세요." }, { status: 500 });
  }
}
