import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { POST } from "@/app/api/auth/login/route";
import { hashPassword } from "@/features/auth/session";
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
    const valid = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", body: JSON.stringify({ email, password: "safe-password-123" }) }));
    const invalid = await POST(new Request("http://leadflow.test/api/auth/login", { method: "POST", body: JSON.stringify({ email, password: "wrong-password" }) }));

    expect(valid.status).toBe(200);
    expect(valid.headers.get("set-cookie")).toContain("HttpOnly");
    expect(invalid.status).toBe(401);
    expect(invalid.headers.get("set-cookie")).toBeNull();
  });
});
