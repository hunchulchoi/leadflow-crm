import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import { POST } from "@/app/api/admin/ad-spend/route";
import { DELETE } from "@/app/api/admin/ad-spend/[spendId]/route";
import { createSessionToken, hashPassword } from "@/features/auth/session";
import { saveAdSpend } from "@/features/analytics/save-ad-spend";
import { prisma } from "@/lib/db";

const p = `ad_spend_route_${Date.now()}`, origin = "http://leadflow.test";
const userIds: string[] = [];

describe("ad spend route", () => {
  afterAll(async () => {
    if (userIds.length) await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.adSpend.deleteMany({ where: { media: p } });
    await prisma.$disconnect();
  });

  it("blocks cross-origin and sales-rep requests", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const u = await prisma.user.create({ data: { email: `${p}_rep@e.test`, name: "영업", passwordHash: await hashPassword("safe-password-123"), role: Role.SALES_REP } });
    userIds.push(u.id);
    const body = JSON.stringify({ yearMonth: "2026-09", media: "매체", campaign: "캠페인", amount: 1 });
    const token = createSessionToken(u, process.env.AUTH_SECRET);
    expect((await POST(new Request(`${origin}/api/admin/ad-spend`, { method: "POST", headers: { origin: "https://x.test", "content-type": "application/json", cookie: `leadflow_session=${token}` }, body }))).status).toBe(403);
    expect((await POST(new Request(`${origin}/api/admin/ad-spend`, { method: "POST", headers: { origin, "content-type": "application/json", cookie: `leadflow_session=${token}` }, body }))).status).toBe(403);
  });

  it("allows admin to delete an ad spend entry", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const admin = await prisma.user.create({ data: { email: `${p}_adm@e.test`, name: "관리자", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } });
    userIds.push(admin.id);
    const spend = await saveAdSpend({ yearMonth: "2026-11", media: p, campaign: "라우트삭제", amount: 10000 }, admin);
    const token = createSessionToken(admin, process.env.AUTH_SECRET);
    const res = await DELETE(new Request(`${origin}/api/admin/ad-spend/${spend.id}`, { method: "DELETE", headers: { origin, cookie: `leadflow_session=${token}` } }), { params: Promise.resolve({ spendId: spend.id }) });
    expect(res.status).toBe(204);
    expect(await prisma.adSpend.findUnique({ where: { id: spend.id } })).toBeNull();
  });
});

