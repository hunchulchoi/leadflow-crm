import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { ingestWebhook } from "@/features/leads/webhook/ingest";
import { prisma } from "@/lib/db";

const prefix = `webhook_${Date.now()}`;
let actorId: string | undefined;

describe("lead webhook ingestion", () => {
  afterAll(async () => {
    try {
      await prisma.auditLog.deleteMany({ where: { actorId } });
      await prisma.lead.deleteMany({ where: { createdById: actorId } });
      await prisma.webhookReceipt.deleteMany({ where: { externalId: { startsWith: prefix } } });
      await prisma.user.deleteMany({ where: { id: actorId } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("creates one lead for repeated provider/external ID deliveries", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 3).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 4).toString("base64");
    const actor = await prisma.user.create({ data: { email: `${prefix}@leadflow.kr`, name: "Webhook 시스템", passwordHash: "test", role: Role.ADMIN } });
    actorId = actor.id;
    const input = { provider: "naver", externalId: `${prefix}_1`, actorId: actor.id, payload: { customerName: "웹훅고객", phone: "010-3333-4444", vehicle: { carModel: "쏘렌토", rentalType: "장기렌트" }, source: { media: "네이버" } } };

    const first = await ingestWebhook(input);
    const retry = await ingestWebhook(input);

    expect(first.duplicate).toBe(false);
    expect(retry).toEqual({ leadId: first.leadId, duplicate: true });
    expect(await prisma.lead.count({ where: { createdById: actor.id } })).toBe(1);
  });
});
