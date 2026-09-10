import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import * as quota from "@/features/open-pool/quota";
import { getPickQuota } from "@/features/open-pool/quota";

const id = `quota-${randomUUID()}`;
afterAll(async () => {
  await prisma.lead.deleteMany({ where: { id } });
  await prisma.user.deleteMany({ where: { id } });
  await prisma.$disconnect();
});
it("counts only this user's Picks within the Seoul calendar day", async () => {
  await prisma.user.create({ data: { id, email: `${id}@example.test`, name: "Quota test", role: "SALES_REP", passwordHash: "unused" } });
  await prisma.lead.create({ data: { id } });
  await prisma.openPoolEvent.createMany({ data: [
    { type: "PICK" as const, occurredAt: new Date("2026-09-05T14:59:59Z") },
    { type: "PICK" as const, occurredAt: new Date("2026-09-05T15:00:00Z") },
    { type: "PICK" as const, occurredAt: new Date("2026-09-06T14:59:59Z") },
    { type: "PICK" as const, occurredAt: new Date("2026-09-06T15:00:00Z") },
    { type: "AUTO_OPEN" as const, occurredAt: new Date("2026-09-06T01:00:00Z") },
  ].map((event) => ({ ...event, leadId: id, userId: id, round: 1 })) });
  expect(await getPickQuota({ id }, new Date("2026-09-06T03:00:00Z"))).toEqual({ limit: 5, used: 2, remaining: 3 });
  expect(await getPickQuota({ id: "not-this-user" }, new Date("2026-09-06T03:00:00Z"))).toEqual({ limit: 5, used: 0, remaining: 5 });
});

it("uses the configured daily Pick limit when the setting contains a valid integer", () => {
  expect((quota as typeof quota & { dailyPickLimitFromSetting: (value: unknown) => number }).dailyPickLimitFromSetting({ defaultRepLimit: 2 })).toBe(2);
  expect((quota as typeof quota & { dailyPickLimitFromSetting: (value: unknown) => number }).dailyPickLimitFromSetting({ defaultRepLimit: -1 })).toBe(5);
});
