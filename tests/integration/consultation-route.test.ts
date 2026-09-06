import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, it } from "vitest";
import { POST } from "@/app/api/leads/[leadId]/consultations/route";
import { prisma } from "@/lib/db";
import { createSessionToken } from "@/features/auth/session";

const id = `consult-api-${randomUUID()}`;
const users: string[] = [];
let ownerToken: string;
let otherToken: string;
const secret = process.env.AUTH_SECRET;
const context = { params: Promise.resolve({ leadId: id }) };
const request = (token: string, body: unknown) => new Request(`http://leadflow.test/api/leads/${id}/consultations`, { method: "POST", headers: { origin: "http://leadflow.test", cookie: `leadflow_session=${token}` }, body: JSON.stringify(body) });
beforeAll(async () => {
  process.env.AUTH_SECRET = "consult-test-".repeat(5);
  for (const suffix of ["owner", "other"]) {
    const user = await prisma.user.create({ data: { email: `${id}-${suffix}@example.test`, name: suffix, role: "SALES_REP", passwordHash: "unused" } });
    users.push(user.id);
    const token = createSessionToken(user, process.env.AUTH_SECRET);
    if (suffix === "owner") ownerToken = token; else otherToken = token;
  }
  await prisma.lead.create({ data: { id, status: "ASSIGNED", assignedUserId: users[0] } });
});
afterAll(async () => {
  await prisma.auditLog.deleteMany({ where: { leadId: id } });
  await prisma.lead.deleteMany({ where: { id } });
  await prisma.user.deleteMany({ where: { id: { in: users } } });
  if (secret === undefined) delete process.env.AUTH_SECRET; else process.env.AUTH_SECRET = secret;
  await prisma.$disconnect();
});
it("rejects anonymous and other-owner writes without creating history", async () => {
  const body = { type: "CALL_SUCCESS", expectedVersion: 1 };
  expect((await POST(request("", body), context)).status).toBe(401);
  expect((await POST(request(otherToken, body), context)).status).toBe(404);
  expect(await prisma.consultationEvent.count({ where: { leadId: id } })).toBe(0);
});
it("persists the callback and rejects a stale retry without duplicate history", async () => {
  const body = { type: "CALLBACK_SCHEDULED", expectedVersion: 1, memo: "내일 다시 연락", nextActionAt: "2030-01-02T09:00:00+09:00" };
  expect((await POST(request(ownerToken, body), context)).status).toBe(201);
  expect((await POST(request(ownerToken, body), context)).status).toBe(409);
  const lead = await prisma.lead.findUniqueOrThrow({ where: { id }, include: { consultationEvents: true } });
  expect(lead.status).toBe("IN_CONTACT");
  expect(lead.nextActionAt?.toISOString()).toBe("2030-01-02T00:00:00.000Z");
  expect(lead.consultationEvents).toHaveLength(1);
  expect(lead.consultationEvents[0].userId).toBe(users[0]);
});
it("rejects invalid type and callback without a schedule", async () => {
  for (const body of [{ type: "INVALID", expectedVersion: 2 }, { type: "CALLBACK_SCHEDULED", expectedVersion: 2 }]) {
    expect((await POST(request(ownerToken, body), context)).status).toBe(400);
  }
});
it("preserves advanced lead stages when recording follow-up calls", async () => {
  for (const status of ["QUOTE_SENT", "CONTRACTED", "DELIVERED", "CANCELLED"] as const) {
    const current = await prisma.lead.update({ where: { id }, data: { status } });
    expect((await POST(request(ownerToken, { type: "CALL_SUCCESS", expectedVersion: current.version }), context)).status).toBe(201);
    expect((await prisma.lead.findUniqueOrThrow({ where: { id } })).status).toBe(status);
  }
});
