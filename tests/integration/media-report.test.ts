import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { getMediaReport } from "@/features/analytics/media-report";

const id = `report-${randomUUID()}`;
const media = `${id}-media`;
afterAll(async () => {
  await prisma.lead.deleteMany({ where: { id: { startsWith: id } } });
  await prisma.adSpend.deleteMany({ where: { media } });
  await prisma.user.deleteMany({ where: { id } });
  await prisma.$disconnect();
});
it("reports first-touch cohorts with unique calls, cancelled contract exclusion, spend and drilldown IDs", async () => {
  await prisma.user.create({ data: { id, email: `${id}@example.test`, name: "report", passwordHash: "unused", role: "ADMIN" } });
  for (const suffix of ["a", "b"]) {
    await prisma.lead.create({ data: { id: `${id}-${suffix}`, createdAt: new Date("2031-01-01T00:00:00+09:00"), sources: { create: [{ media, isFirstTouch: true }, { media: "secondary", isFirstTouch: false }] }, consultationEvents: { create: [{ userId: id, type: "CALL_SUCCESS" }, { userId: id, type: "CALL_SUCCESS" }] }, contracts: { create: { contractOwnerId: id, status: suffix === "a" ? "COMPLETED" : "CANCELLED", revenue: 1000000, contributionMargin: 300000 } } } });
  }
  await prisma.adSpend.create({ data: { yearMonth: "2031-01", media, campaign: "test", amount: 1200000 } });
  const report = await getMediaReport("2031-01");
  expect(report.rows.find((row) => row.media === media)).toMatchObject({ leads: 2, calls: 2, contracts: 1, revenue: 1000000, cpa: 1200000 });
  expect(report.leads.filter((lead) => lead.media === media).map((lead) => lead.id).sort()).toEqual([`${id}-a`, `${id}-b`]);
  expect((await getMediaReport("2030-12")).leads.some((lead) => lead.id.startsWith(id))).toBe(false);
  await prisma.contract.create({ data: { leadId: `${id}-a`, contractOwnerId: id, status: "COMPLETED", revenue: 500000 } });
  const updated = (await getMediaReport("2031-01")).rows.find((row) => row.media === media);
  expect(updated).toMatchObject({ converted: 1, contracts: 2, contractRate: 50, revenue: 1500000, cpa: 600000 });
});
