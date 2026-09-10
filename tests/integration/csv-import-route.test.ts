import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { POST } from "@/app/api/admin/imports/route";
import { createSessionToken, hashPassword } from "@/features/auth/session";
import { prisma } from "@/lib/db";

const prefix = `csv_route_${Date.now()}`;
const ids: string[] = [];
const origin = "http://leadflow.test";

describe("CSV import route guard", () => {
  afterAll(async () => { await prisma.user.deleteMany({ where: { id: { in: ids } } }); await prisma.$disconnect(); });

  it("rejects cross-origin and non-admin upload attempts before storage access", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const rep = await prisma.user.create({ data: { email: `${prefix}@example.test`, name: "영업", passwordHash: await hashPassword("safe-password-123"), role: Role.SALES_REP } }); ids.push(rep.id);
    const form = () => { const data = new FormData(); data.set("file", new File(["고객명,연락처,차량,매체\n홍길동,010,차량,매체"], "leads.csv", { type: "text/csv" })); data.set("mapping", JSON.stringify({ customerName: "고객명", phone: "연락처", carModel: "차량", media: "매체" })); return data; };
    const token = createSessionToken(rep, process.env.AUTH_SECRET);
    const crossOrigin = await POST(new Request(`${origin}/api/admin/imports`, { method: "POST", headers: { origin: "https://attacker.test", cookie: `leadflow_session=${token}` }, body: form() }));
    const forbidden = await POST(new Request(`${origin}/api/admin/imports`, { method: "POST", headers: { origin, cookie: `leadflow_session=${token}` }, body: form() }));
    expect(crossOrigin.status).toBe(403);
    expect(forbidden.status).toBe(403);
  });
});
