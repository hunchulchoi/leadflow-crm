import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { listVisibleLeads } from "@/features/leads/queries";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `lead_query_${Date.now()}`;
const ids: string[] = [];

describe("lead workspace queries", () => {
  afterAll(async () => {
    try {
      await prisma.lead.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("scopes a sales rep to their assigned leads while an admin sees every lead", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 11).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 12).toString("base64");
    const [admin, repA, repB] = await Promise.all(["admin", "a", "b"].map((suffix) => prisma.user.create({ data: { email: `${prefix}_${suffix}@leadflow.kr`, name: `사용자${suffix}`, passwordHash: "test", role: suffix === "admin" ? Role.ADMIN : Role.SALES_REP } })));
    ids.push(admin.id, repA.id, repB.id);
    const first = await createLead({ customerName: "가나다", phone: "010-1111-3333", vehicle: { carModel: "K5" }, source: { media: "네이버" } }, admin);
    const second = await createLead({ customerName: "라마바", phone: "010-2222-4444", vehicle: { carModel: "쏘렌토" }, source: { media: "메타" } }, admin);
    await prisma.lead.update({ where: { id: first.leadId }, data: { assignedUserId: repA.id } });
    await prisma.lead.update({ where: { id: second.leadId }, data: { assignedUserId: repB.id } });

    expect((await listVisibleLeads({}, admin)).map((lead) => lead.id)).toEqual(expect.arrayContaining([first.leadId, second.leadId]));
    expect((await listVisibleLeads({}, repA)).map((lead) => lead.id)).toEqual([first.leadId]);
    expect((await listVisibleLeads({ query: "ㄱㄴㄷ" }, admin)).map((lead) => lead.id)).toEqual([first.leadId]);
  });
});
