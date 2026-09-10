import { describe, expect, it } from "vitest";

import { createSessionToken, hashPassword, verifyPassword, verifySessionToken } from "@/features/auth/session";

describe("credential session security", () => {
  const secret = "s".repeat(48);

  it("hashes and verifies a password without storing the plaintext", async () => {
    const passwordHash = await hashPassword("correct horse battery staple");
    expect(passwordHash).not.toContain("correct horse battery staple");
    await expect(verifyPassword("correct horse battery staple", passwordHash)).resolves.toBe(true);
    await expect(verifyPassword("wrong password", passwordHash)).resolves.toBe(false);
  });

  it("creates a signed, expiring session token", () => {
    const token = createSessionToken({ id: "user-1", role: "ADMIN", sessionVersion: 3 }, secret, 1_700_000_000_000);

    expect(verifySessionToken(token, secret, 1_700_000_000_500)).toEqual({ id: "user-1", role: "ADMIN", sessionVersion: 3 });
    expect(verifySessionToken(token, `${secret}changed`, 1_700_000_000_500)).toBeNull();
    expect(verifySessionToken(token, secret, 1_800_000_000_000)).toBeNull();
  });
});
