import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST } from "@/app/api/open-pool/[leadId]/pick/route";
import { createSessionToken } from "@/features/auth/session";
import { prisma } from "@/lib/db";

const prefix = `pick-route-${randomUUID()}`;
let actorId: string;
let token: string;
const originalSecret = process.env.AUTH_SECRET;
const context = (id: string) => ({ params: Promise.resolve({ leadId: id }) });
const request = (authenticated = true, origin = "http://leadflow.test") => new Request("http://leadflow.test/api/open-pool/test/pick", {
  method: "POST", headers: { origin, ...(authenticated ? { cookie: `leadflow_session=${token}` } : {}) },
  body: JSON.stringify({ dailyLimit: 999, actorId: "forged-user" }),
});

describe("open pool Pick API", () => {
  beforeAll(async () => {
    process.env.AUTH_SECRET = "test-secret-".repeat(5);
    const actor = await prisma.user.create({ data: { email: `${prefix}@example.test`, name: "Pick API test", role: "SALES_REP", passwordHash: "unused" } });
    actorId = actor.id;
    token = createSessionToken(actor, process.env.AUTH_SECRET);
    await prisma.lead.createMany({ data: ["available", "quota"].map((id) => ({ id: `${prefix}-${id}`, status: "OPEN_POOL", openPoolRound: 1, createdById: actorId })) });
  });
  afterAll(async () => {
    await prisma.auditLog.deleteMany({ where: { actorId } });
    await prisma.lead.deleteMany({ where: { createdById: actorId } });
    await prisma.user.delete({ where: { id: actorId } });
    if (originalSecret === undefined) delete process.env.AUTH_SECRET;
    else process.env.AUTH_SECRET = originalSecret;
    await prisma.$disconnect();
  });
  it("rejects anonymous and cross-origin mutations", async () => {
    expect((await POST(request(false), context(`${prefix}-available`))).status).toBe(401);
    expect((await POST(request(true, "https://attacker.test"), context(`${prefix}-available`))).status).toBe(403);
    expect(await prisma.openPoolEvent.count({ where: { userId: actorId } })).toBe(0);
  });
  it("assigns to the session user and rejects an already claimed lead", async () => {
    const response = await POST(request(), context(`${prefix}-available`));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "PICKED" });
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: `${prefix}-available` } })).assignedUserId).toBe(actorId);
    expect((await POST(request(), context(`${prefix}-available`))).status).toBe(409);
  });
  it("returns 404 for a nonexistent lead", async () => {
    expect((await POST(request(), context(`${prefix}-missing`))).status).toBe(404);
  });
  it("enforces the server default of five despite a forged request limit", async () => {
    await prisma.openPoolEvent.createMany({ data: Array.from({ length: 4 }, () => ({ leadId: `${prefix}-available`, userId: actorId, type: "PICK" as const, round: 1 })) });
    const response = await POST(request(), context(`${prefix}-quota`));
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ status: "LIMIT_REACHED" });
    expect((await prisma.lead.findUniqueOrThrow({ where: { id: `${prefix}-quota` } })).status).toBe("OPEN_POOL");
  });
});
