import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("rejects a missing database URL", () => {
    expect(() => parseEnv({ AUTH_SECRET: "x".repeat(32) })).toThrow("DATABASE_URL");
  });

  it("rejects an AUTH_SECRET that is shorter than 32 characters", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
        AUTH_SECRET: "too-short",
      })
    ).toThrow("AUTH_SECRET");
  });

  it("parses valid environment variables with default or provided NODE_ENV", () => {
    const parsed = parseEnv({
      DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      AUTH_SECRET: "a".repeat(32),
    });
    expect(parsed.DATABASE_URL).toBe("postgresql://user:pass@localhost:5432/db");
    expect(parsed.AUTH_SECRET).toBe("a".repeat(32));
    expect(["development", "test", "production"]).toContain(parsed.NODE_ENV);
  });

  it("accepts optional variables like PORT and JOB_SECRET", () => {
    const parsed = parseEnv({
      DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
      AUTH_SECRET: "b".repeat(32),
      PORT: "4000",
      OPEN_POOL_JOB_SECRET: "secret123",
    });
    expect(parsed.PORT).toBe(4000);
    expect(parsed.OPEN_POOL_JOB_SECRET).toBe("secret123");
  });
});
