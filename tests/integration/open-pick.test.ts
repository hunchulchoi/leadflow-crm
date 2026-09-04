import { afterAll, describe, expect, it } from "vitest";
import { LeadStatus, Role } from "@prisma/client";

import { pickOpenLead } from "@/features/open-pool/pick";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `pick_${Date.now()}`;
const actorIds: string[] = [];

describe("open-pool atomic pick", () => {
  afterAll(async () => {
    try {
      await prisma.auditLog.deleteMany({ where: { actorId: { in: actorIds } } });
      await prisma.lead.deleteMany({ where: { createdById: { in: actorIds } } });
      await prisma.user.deleteMany({ where: { id: { in: actorIds } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("allows exactly one simultaneous pick", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 8).toString("base64");
    const users = await Promise.all(["a", "b"].map((suffix) => prisma.user.create({ data: { email: `${prefix}_${suffix}@leadflow.kr`, name: `영업${suffix}`, passwordHash: "test", role: Role.SALES_REP } })));
    actorIds.push(...users.map((user) => user.id));
    const lead = await createLead({ customerName: "오픈고객", phone: "010-7777-8888", vehicle: { carModel: "EV6" }, source: { media: "메타" } }, users[0]);
    await prisma.lead.update({ where: { id: lead.leadId }, data: { status: LeadStatus.OPEN_POOL, openPoolRound: 1 } });

    const results = await Promise.all(users.map((user) => pickOpenLead(lead.leadId, user, 5)));
    expect(results.filter((result) => result.status === "PICKED")).toHaveLength(1);
    expect(results.filter((result) => result.status === "ALREADY_PICKED")).toHaveLength(1);
  });
});
