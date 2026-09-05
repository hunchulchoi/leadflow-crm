import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { getTodayQueue } from "@/features/consultations/today-query";
import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";

const prefix = `today_${Date.now()}`;
const ids: string[] = [];

describe("today consultation queue", () => {
  afterAll(async () => {
    try {
      await prisma.lead.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("returns only the actor's due next actions ordered by urgency", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 15).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 16).toString("base64");
    const [rep, other] = await Promise.all(["rep", "other"].map((suffix) => prisma.user.create({ data: { email: `${prefix}_${suffix}@leadflow.kr`, name: suffix, passwordHash: "test", role: Role.SALES_REP } })));
    ids.push(rep.id, other.id);
    const early = await createLead({ customerName: "우선고객", phone: "010-0000-0001", vehicle: { carModel: "K5" }, source: { media: "네이버" } }, rep);
    const otherLead = await createLead({ customerName: "타인고객", phone: "010-0000-0002", vehicle: { carModel: "K8" }, source: { media: "메타" } }, rep);
    await prisma.lead.update({ where: { id: early.leadId }, data: { assignedUserId: rep.id, nextActionAt: new Date("2026-09-05T08:00:00+09:00") } });
    await prisma.lead.update({ where: { id: otherLead.leadId }, data: { assignedUserId: other.id, nextActionAt: new Date("2026-09-05T07:00:00+09:00") } });

    const queue = await getTodayQueue(rep, new Date("2026-09-05T09:00:00+09:00"));
    expect(queue.map((lead) => lead.id)).toEqual([early.leadId]);
  });
});
