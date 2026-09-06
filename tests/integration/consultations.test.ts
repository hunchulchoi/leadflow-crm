import { afterAll, describe, expect, it } from "vitest";
import { ConsultationType, Role } from "@prisma/client";

import { addConsultationEvent } from "@/features/consultations/add-event";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `consult_${Date.now()}`;
let actorId: string | undefined;

describe("consultation history", () => {
  afterAll(async () => {
    try {
      await prisma.auditLog.deleteMany({ where: { actorId } });
      await prisma.lead.deleteMany({ where: { createdById: actorId } });
      await prisma.user.deleteMany({ where: { id: actorId } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("appends events and updates only the cached current lead status", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 5).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 6).toString("base64");
    const actor = await prisma.user.create({ data: { email: `${prefix}@leadflow.kr`, name: "상담사", passwordHash: "test", role: Role.SALES_REP } });
    actorId = actor.id;
    const lead = await createLead({ customerName: "상담고객", phone: "010-5555-6666", vehicle: { carModel: "K8" }, source: { media: "네이버" } }, actor);
    await prisma.lead.update({ where: { id: lead.leadId }, data: { assignedUserId: actor.id } });

    await addConsultationEvent({ leadId: lead.leadId, type: ConsultationType.CALL_SUCCESS, memo: "통화 성공", expectedVersion: 1 }, actor);
    const quote = await addConsultationEvent({ leadId: lead.leadId, type: ConsultationType.QUOTE_SENT, memo: "문자 견적 발송", expectedVersion: 2 }, actor);

    expect(quote.type).toBe(ConsultationType.QUOTE_SENT);
    const saved = await prisma.lead.findUniqueOrThrow({ where: { id: lead.leadId }, include: { consultationEvents: { orderBy: { occurredAt: "asc" } } } });
    expect(saved.status).toBe("QUOTE_SENT");
    expect(saved.version).toBe(3);
    expect(saved.consultationEvents.map((event) => event.type)).toEqual([ConsultationType.CALL_SUCCESS, ConsultationType.QUOTE_SENT]);
  });
});
