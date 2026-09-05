import { afterAll, describe, expect, it } from "vitest";
import { ConsultationType, Role } from "@prisma/client";

import { getLeadWorkspace } from "@/features/leads/queries";
import { addConsultationEvent } from "@/features/consultations/add-event";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `workspace_${Date.now()}`;
const ids: string[] = [];

describe("lead workspace query", () => {
  afterAll(async () => {
    try {
      await prisma.lead.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("returns complete history to the owner and rejects another sales rep", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 13).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 14).toString("base64");
    const [owner, other] = await Promise.all(["owner", "other"].map((suffix) => prisma.user.create({ data: { email: `${prefix}_${suffix}@leadflow.kr`, name: suffix, passwordHash: "test", role: Role.SALES_REP } })));
    ids.push(owner.id, other.id);
    const lead = await createLead({ customerName: "상세고객", phone: "010-1010-2020", vehicle: { carModel: "아이오닉 5" }, source: { media: "유튜브" } }, owner);
    await prisma.lead.update({ where: { id: lead.leadId }, data: { assignedUserId: owner.id } });
    await addConsultationEvent({ leadId: lead.leadId, type: ConsultationType.CALL_SUCCESS, expectedVersion: 1 }, owner);

    expect((await getLeadWorkspace(lead.leadId, owner))?.consultationEvents).toHaveLength(1);
    expect(await getLeadWorkspace(lead.leadId, other)).toBeNull();
  });
});
