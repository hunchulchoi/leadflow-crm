import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { POST } from "@/app/api/admin/users/route";
import { PATCH } from "@/app/api/admin/users/[userId]/route";
import { createSessionToken, hashPassword } from "@/features/auth/session";
import { getRequestUser } from "@/features/auth/request-user";
import { prisma } from "@/lib/db";

const prefix = `admin_users_${Date.now()}`;
const ids: string[] = [];
const origin = "http://leadflow.test";

function requestHeaders(token: string) {
  return { origin, "content-type": "application/json", cookie: `leadflow_session=${token}` };
}

describe("admin user routes", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
  });

  it("allows an admin to create a sales account and blocks a sales rep", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const [admin, rep] = await Promise.all([
      prisma.user.create({ data: { email: `${prefix}_admin@example.test`, name: "관리자", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } }),
      prisma.user.create({ data: { email: `${prefix}_rep@example.test`, name: "영업", passwordHash: await hashPassword("safe-password-123"), role: Role.SALES_REP } }),
    ]);
    ids.push(admin.id, rep.id);
    const body = { email: `${prefix}_new@example.test`, name: "신규 영업", password: "new-safe-password", role: "SALES_REP" };
    const forbidden = await POST(new Request(`${origin}/api/admin/users`, { method: "POST", headers: requestHeaders(createSessionToken(rep, process.env.AUTH_SECRET)), body: JSON.stringify(body) }));
    const created = await POST(new Request(`${origin}/api/admin/users`, { method: "POST", headers: requestHeaders(createSessionToken(admin, process.env.AUTH_SECRET)), body: JSON.stringify(body) }));

    expect(forbidden.status).toBe(403);
    expect(created.status).toBe(201);
    const result = await created.json();
    ids.push(result.id);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: result.id } })).passwordHash).not.toContain(body.password);
  });

  it("revokes an account's existing session when an admin disables it or resets its password", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const admin = await prisma.user.create({ data: { email: `${prefix}_admin2@example.test`, name: "관리자2", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } });
    const target = await prisma.user.create({ data: { email: `${prefix}_target@example.test`, name: "대상", passwordHash: await hashPassword("safe-password-123"), role: Role.SALES_REP } });
    ids.push(admin.id, target.id);
    const targetToken = createSessionToken(target, process.env.AUTH_SECRET);
    const response = await PATCH(new Request(`${origin}/api/admin/users/${target.id}`, { method: "PATCH", headers: requestHeaders(createSessionToken(admin, process.env.AUTH_SECRET)), body: JSON.stringify({ isActive: false, password: "reset-safe-password" }) }), { params: Promise.resolve({ userId: target.id }) });

    expect(response.status).toBe(200);
    expect(await getRequestUser(new Request(origin, { headers: { cookie: `leadflow_session=${targetToken}` } }))).toBeNull();
    const saved = await prisma.user.findUniqueOrThrow({ where: { id: target.id } });
    expect(saved.isActive).toBe(false);
    expect(saved.sessionVersion).toBe(2);
    expect(await getRequestUser(new Request(origin, { headers: { cookie: `leadflow_session=${targetToken}` } }))).toBeNull();
  });

  it("revokes sessions for a role change but not for an automatic-assignment toggle", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const admin = await prisma.user.create({ data: { email: `${prefix}_admin3@example.test`, name: "관리자3", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } });
    const target = await prisma.user.create({ data: { email: `${prefix}_target2@example.test`, name: "대상2", passwordHash: await hashPassword("safe-password-123"), role: Role.SALES_REP } });
    ids.push(admin.id, target.id);
    const adminToken = createSessionToken(admin, process.env.AUTH_SECRET);
    const token = createSessionToken(target, process.env.AUTH_SECRET);
    const assignmentOnly = await PATCH(new Request(`${origin}/api/admin/users/${target.id}`, { method: "PATCH", headers: requestHeaders(adminToken), body: JSON.stringify({ isWorking: false }) }), { params: Promise.resolve({ userId: target.id }) });
    expect(assignmentOnly.status).toBe(200);
    expect(await getRequestUser(new Request(origin, { headers: { cookie: `leadflow_session=${token}` } }))).not.toBeNull();

    const roleChange = await PATCH(new Request(`${origin}/api/admin/users/${target.id}`, { method: "PATCH", headers: requestHeaders(adminToken), body: JSON.stringify({ role: "ADMIN" }) }), { params: Promise.resolve({ userId: target.id }) });
    expect(roleChange.status).toBe(200);
    expect(await getRequestUser(new Request(origin, { headers: { cookie: `leadflow_session=${token}` } }))).toBeNull();
  });
});
