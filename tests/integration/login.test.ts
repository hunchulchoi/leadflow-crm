import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { POST } from "@/app/api/auth/login/route";
import { getRequestUser } from "@/features/auth/request-user";
import { createSessionToken, hashPassword } from "@/features/auth/session";
import { prisma } from "@/lib/db";

const email = `login_${Date.now()}@leadflow.kr`;

describe("credential login route", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  it("issues an HttpOnly signed session cookie only for valid credentials", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    await prisma.user.create({ data: { email, name: "로그인 사용자", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } });
    const headers = { origin: "http://leadflow.test", "content-type": "application/json" };
    const valid = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", headers, body: JSON.stringify({ email, password: "safe-password-123" }) }));
    const invalid = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", headers, body: JSON.stringify({ email, password: "wrong-password" }) }));
    const crossOrigin = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", headers: { origin: "https://attacker.test", "content-type": "application/json" }, body: JSON.stringify({ email, password: "safe-password-123" }) }));
    const nonJson = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", headers: { origin: "http://leadflow.test" }, body: JSON.stringify({ email, password: "safe-password-123" }) }));

    expect(valid.status).toBe(200);
    expect(valid.headers.get("set-cookie")).toContain("HttpOnly");
    expect(invalid.status).toBe(401);
    expect(invalid.headers.get("set-cookie")).toBeNull();
    expect(crossOrigin.status).toBe(403);
    expect(nonJson.status).toBe(415);
  });

  it("rejects a token after its user's session version is incremented", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    const user = await prisma.user.create({ data: { email: `version_${email}`, name: "세션 무효화 사용자", passwordHash: await hashPassword("safe-password-123"), role: Role.ADMIN } });
    const token = createSessionToken(user, process.env.AUTH_SECRET);
    await prisma.user.update({ where: { id: user.id }, data: { sessionVersion: { increment: 1 } } });

    await expect(getRequestUser(new Request("http://leadflow.test", { headers: { cookie: `leadflow_session=${token}` } }))).resolves.toBeNull();
    await prisma.user.delete({ where: { id: user.id } });
  });

  it("treats a malformed encoded session cookie as anonymous", async () => {
    process.env.AUTH_SECRET = "a".repeat(48);
    await expect(getRequestUser(new Request("http://leadflow.test", { headers: { cookie: "leadflow_session=%E0%A4%A" } }))).resolves.toBeNull();
  });
});
