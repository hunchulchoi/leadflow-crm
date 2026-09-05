import { afterAll, describe, expect, it } from "vitest";
import { ConsultationType, LeadStatus, OpenPoolEventType, Role } from "@prisma/client";

import { transitionEligibleLeads } from "@/features/open-pool/transition";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `open_transition_${Date.now()}`;
const ids: string[] = [];

describe("open-pool transition", () => {
  afterAll(async () => {
    try {
      await prisma.lead.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("opens a third-absence lead once and preserves a single automatic-open event", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 21).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 22).toString("base64");
    const actor = await prisma.user.create({ data: { email: `${prefix}@leadflow.kr`, name: "상담 담당자", passwordHash: "test", role: Role.SALES_REP } });
    ids.push(actor.id);
    const lead = await createLead({ customerName: "부재고객", phone: "010-1111-0000", vehicle: { carModel: "EV6" }, source: { media: "메타" } }, actor);
    await prisma.lead.update({ where: { id: lead.leadId }, data: { status: LeadStatus.IN_CONTACT } });
    await prisma.consultationEvent.createMany({ data: [ConsultationType.ABSENCE_1, ConsultationType.ABSENCE_2, ConsultationType.ABSENCE_3].map((type, index) => ({ leadId: lead.leadId, userId: actor.id, type, occurredAt: new Date(`2026-09-0${index + 1}T09:00:00+09:00`) })) });

    const first = await transitionEligibleLeads(new Date("2026-09-05T09:00:00+09:00"));
    const second = await transitionEligibleLeads(new Date("2026-09-05T09:00:00+09:00"));
    const opened = await prisma.lead.findUniqueOrThrow({ where: { id: lead.leadId }, include: { openPoolEvents: true } });

    expect(first.openedLeadIds).toContain(lead.leadId);
    expect(second.openedLeadIds).not.toContain(lead.leadId);
    expect(opened.status).toBe(LeadStatus.OPEN_POOL);
    expect(opened.openPoolRound).toBe(1);
    expect(opened.openPoolEvents.filter((event) => event.type === OpenPoolEventType.AUTO_OPEN)).toHaveLength(1);
  });
});
