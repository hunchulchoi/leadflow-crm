import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { ingestWebhook } from "@/features/leads/webhook/ingest";
import { createLeadSchema } from "@/features/leads/schemas";

const webhookSchema = z.object({
  provider: z.string().trim().min(1).max(80),
  externalId: z.string().trim().min(1).max(160),
  payload: createLeadSchema,
});

function isValidSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const received = Buffer.from(signature.replace(/^sha256=/, ""), "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  return received.length === expectedBuffer.length && timingSafeEqual(received, expectedBuffer);
}

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET;
  const actorId = process.env.WEBHOOK_ACTOR_ID;
  if (!secret || !actorId) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });

  const rawBody = await request.text();
  if (!isValidSignature(rawBody, request.headers.get("x-leadflow-signature"), secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const body = webhookSchema.parse(JSON.parse(rawBody));
    const result = await ingestWebhook({ ...body, actorId });
    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Webhook payload is invalid" : "Webhook ingestion failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
