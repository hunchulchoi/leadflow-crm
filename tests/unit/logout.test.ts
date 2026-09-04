import { describe, expect, it } from "vitest";

import { POST } from "@/app/api/auth/logout/route";

describe("logout route", () => {
  it("expires the HTTP-only session cookie", async () => {
    const response = await POST();
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });
});
