import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const testPrefix = `create_lead_${Date.now()}`;
let actorId: string | undefined;

describe("manual lead creation", () => {
  afterAll(async () => {
    try {
      await prisma.auditLog.deleteMany({ where: { actorId } });
      await prisma.lead.deleteMany({ where: { createdById: actorId } });
      await prisma.user.deleteMany({ where: { email: { contains: testPrefix } } });
      await prisma.$disconnect();
    } catch {
      // The database may be unavailable while local development is offline.
    }
  });

  it("keeps a same-phone submission as a new lead and returns the original as a duplicate candidate", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 1).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 2).toString("base64");

    const actor = await prisma.user.create({
      data: {
        email: `${testPrefix}@leadflow.kr`,
        name: "등록 담당자",
        passwordHash: "test-password-hash",
        role: Role.ADMIN,
      },
    });
    actorId = actor.id;

    const input = {
      customerName: "홍길동",
      phone: "010-1234-5678",
      email: "hong@example.com",
      vehicle: { carModel: "그랜저 GN7", rentalType: "장기렌트", preferredTerm: 48 },
      source: { media: "네이버", campaign: "2026-가을", creative: "배너 A" },
    };

    const first = await createLead(input, { id: actor.id });
    const second = await createLead(input, { id: actor.id });

    expect(second.leadId).not.toBe(first.leadId);
    expect(second.duplicateCandidates).toEqual([first.leadId]);

    const contact = await prisma.leadContact.findUniqueOrThrow({ where: { leadId: first.leadId } });
    expect(contact.encryptedPhone).not.toContain("01012345678");
    expect(contact.encryptedEmail).not.toContain("hong@example.com");
  });
});
