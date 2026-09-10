import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { POST } from "@/app/api/leads/route";
import { createSessionToken } from "@/features/auth/session";
import { prisma } from "@/lib/db";

const prefix = `manual_route_${Date.now()}`;
const ids: string[] = [];

describe("manual lead route", () => {
  afterAll(async () => {
    try {
      await prisma.lead.deleteMany({ where: { createdById: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
      await prisma.$disconnect();
    } catch { /* offline cleanup */ }
  });

  it("rejects anonymous submission and creates an encrypted lead for an authenticated user", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 31).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 32).toString("base64");
    const actor = await prisma.user.create({ data: { email: `${prefix}@leadflow.kr`, name: "등록 담당자", passwordHash: "test", role: Role.SALES_REP } });
    ids.push(actor.id);
    const body = { customerName: "신규고객", phone: "010-1234-5678", vehicle: { carModel: "쏘나타" }, source: { media: "네이버" } };

    const anonymous = await POST(new Request("http://leadflow.test/api/leads", { method: "POST", headers: { origin: "http://leadflow.test" }, body: JSON.stringify(body) }));
    const token = createSessionToken(actor, process.env.AUTH_SECRET);
    const crossOrigin = await POST(new Request("http://leadflow.test/api/leads", { method: "POST", headers: { origin: "https://attacker.test", cookie: `leadflow_session=${token}` }, body: JSON.stringify(body) }));
    const authorized = await POST(new Request("http://leadflow.test/api/leads", { method: "POST", headers: { origin: "http://leadflow.test", cookie: `leadflow_session=${token}` }, body: JSON.stringify(body) }));

    expect(anonymous.status).toBe(401);
    expect(crossOrigin.status).toBe(403);
    expect(authorized.status).toBe(201);
    const result = await authorized.json();
    expect(result.leadId).toMatch(/^LF-\d{6}-\d{6}$/);
    const created = await prisma.lead.findUnique({ where: { id: result.leadId }, include: { contact: true } });
    expect(created?.contact?.encryptedPhone).not.toContain("010-1234-5678");
  });
});
