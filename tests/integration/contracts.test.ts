import { afterAll, describe, expect, it } from "vitest";
import { ContractStatus, Role } from "@prisma/client";

import { cancelContract, saveContract } from "@/features/contracts/save-contract";
import { saveDelivery } from "@/features/contracts/save-delivery";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `contract_${Date.now()}`;
let actorId: string | undefined;

describe("contract and delivery lifecycle", () => {
  afterAll(async () => {
    try {
      await prisma.auditLog.deleteMany({ where: { actorId } });
      await prisma.lead.deleteMany({ where: { createdById: actorId } });
      await prisma.user.deleteMany({ where: { id: actorId } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("stores integer KRW, completes a contract, and records delivery", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 9).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 10).toString("base64");
    const actor = await prisma.user.create({ data: { email: `${prefix}@leadflow.kr`, name: "계약담당", passwordHash: "test", role: Role.SALES_REP } });
    actorId = actor.id;
    const lead = await createLead({ customerName: "계약고객", phone: "010-9999-0000", vehicle: { carModel: "GV80" }, source: { media: "엔카" } }, actor);
    const contract = await saveContract({ leadId: lead.leadId, ownerId: actor.id, status: ContractStatus.COMPLETED, contractDate: new Date("2026-09-04"), contractAmount: 12_000_000, revenue: 1_200_000, contributionMargin: 420_000 }, actor);
    const delivery = await saveDelivery({ contractId: contract.id, scheduledDate: new Date("2026-09-10"), completedDate: new Date("2026-09-11") }, actor);

    expect(contract.contractAmount).toBe(12_000_000);
    expect(delivery.status).toBe("COMPLETED");
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: lead.leadId } })).status).toBe("DELIVERED");
  });
});
