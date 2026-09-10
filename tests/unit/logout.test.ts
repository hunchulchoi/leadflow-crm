import { describe, expect, it } from "vitest";

import { POST } from "@/app/api/auth/logout/route";

describe("logout route", () => {
  it("expires the HTTP-only session cookie", async () => {
    const response = await POST(new Request("http://leadflow.test/api/auth/logout", { method: "POST", headers: { origin: "http://leadflow.test" } }));
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("rejects a cross-origin logout request", async () => {
    const response = await POST(new Request("http://leadflow.test/api/auth/logout", { method: "POST", headers: { origin: "https://attacker.test" } }));
    expect(response.status).toBe(403);
  });
});
