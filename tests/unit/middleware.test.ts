import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { middleware } from "@/middleware";

describe("CRM route middleware", () => {
  it("redirects unauthenticated CRM navigation to login and permits login/API paths", () => {
    const protectedResponse = middleware(new NextRequest("http://leadflow.test/analytics"));
    expect(protectedResponse?.headers.get("location")).toContain("/login");
    expect(middleware(new NextRequest("http://leadflow.test/login"))).toBeUndefined();
    expect(middleware(new NextRequest("http://leadflow.test/api/auth/login"))).toBeUndefined();
  });

  it("permits public image assets without a session", () => {
    expect(middleware(new NextRequest("http://leadflow.test/images/login-success-businessman.avif"))).toBeUndefined();
    expect(middleware(new NextRequest("http://leadflow.test/icon.svg"))).toBeUndefined();
    expect(middleware(new NextRequest("http://leadflow.test/logo.svg"))).toBeUndefined();
  });
});
