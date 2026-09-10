import { afterAll, describe, expect, it } from "vitest";
import { ContractStatus, Role } from "@prisma/client";

import { cancelContract, saveContract } from "@/features/contracts/save-contract";
import * as contractWrites from "@/features/contracts/save-contract";
import { correctCompletedDelivery, saveDelivery } from "@/features/contracts/save-delivery";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";
import { POST } from "@/app/api/contracts/[contractId]/delivery/route";
import { createSessionToken } from "@/features/auth/session";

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
    const inProgressContract = await saveContract({ leadId: lead.leadId, ownerId: actor.id, status: ContractStatus.IN_PROGRESS, contractAmount: 12_000_000 }, actor);
    const contract = await (contractWrites as typeof contractWrites & {
      completeContract: (input: { contractId: string; contractDate: Date; revenue: number; contributionMargin: number }, actor: { id: string }) => Promise<typeof inProgressContract>
    }).completeContract({ contractId: inProgressContract.id, contractDate: new Date("2026-09-04"), revenue: 1_200_000, contributionMargin: 420_000 }, actor);
    const delivery = await saveDelivery({ contractId: contract.id, scheduledDate: new Date("2026-09-10"), completedDate: new Date("2026-09-11") }, actor);

    expect(contract.contractAmount).toBe(12_000_000);
    const context = { params: Promise.resolve({ contractId: contract.id }) };
    const url = `http://leadflow.test/api/contracts/${contract.id}/delivery`;
    expect((await POST(new Request(url, { method: "POST", headers: { origin: "http://leadflow.test" }, body: "{}" }), context)).status).toBe(401);
    process.env.AUTH_SECRET = "delivery-test-".repeat(5);
    const token = createSessionToken(actor, process.env.AUTH_SECRET);
    const response = await POST(new Request(url, { method: "POST", headers: { origin: "http://leadflow.test", cookie: `leadflow_session=${token}` }, body: JSON.stringify({ completedDate: "2026-09-11T00:00:00Z" }) }), context);
    expect(response.status).toBe(200);
    expect(await prisma.auditLog.count({ where: { entityType: "Delivery", entityId: delivery.id } })).toBe(1);
    await expect(saveDelivery({ contractId: contract.id, completedDate: new Date("2026-09-12") }, actor)).rejects.toThrow("이미 출고 완료");
    expect(delivery.status).toBe("COMPLETED");
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: lead.leadId } })).status).toBe("DELIVERED");
    const admin = await prisma.user.create({ data: { email: `${prefix}_admin@leadflow.kr`, name: "계약관리자", passwordHash: "test", role: Role.ADMIN } });
    await expect(correctCompletedDelivery({ contractId: contract.id, completedDate: new Date("2026-09-12") }, actor)).rejects.toThrow("관리자만");
    const corrected = await correctCompletedDelivery({ contractId: contract.id, completedDate: new Date("2026-09-12") }, admin);
    expect(corrected.completedDate?.toISOString()).toBe("2026-09-12T00:00:00.000Z");
    expect(await prisma.auditLog.count({ where: { entityType: "Delivery", entityId: delivery.id, action: "CORRECT_COMPLETED_DATE" } })).toBe(1);
    await prisma.user.delete({ where: { id: admin.id } });
    await cancelContract({ contractId: contract.id, reason: "고객 요청" }, actor);
    await expect(saveDelivery({ contractId: contract.id, completedDate: new Date("2026-09-12") }, actor)).rejects.toThrow("완료된 계약");
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: lead.leadId } })).status).toBe("CANCELLED");
  });
});
