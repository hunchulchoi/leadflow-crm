import { timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

import { transitionEligibleLeads } from "@/features/open-pool/transition";

function hasValidJobSecret(value: string | null, secret: string | undefined) {
  if (!secret || !value?.startsWith("Bearer ")) return false;
  const received = Buffer.from(value.slice(7));
  const expected = Buffer.from(secret);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  if (!hasValidJobSecret(request.headers.get("authorization"), process.env.OPEN_POOL_JOB_SECRET)) {
    return NextResponse.json({ error: "Invalid job secret" }, { status: 401 });
  }
  return NextResponse.json(await transitionEligibleLeads());
}
