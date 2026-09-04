import { describe, expect, it, vi } from "vitest";
import type { Prisma } from "@prisma/client";

import { appendAudit, redactSensitiveFields } from "@/lib/audit";

describe("audit log privacy", () => {
  it("redacts plaintext contact values recursively before writing a change summary", () => {
    expect(
      redactSensitiveFields({
        encryptedPhone: "ciphertext",
        phone: "01012345678",
        email: "hong@example.com",
        nested: { encryptedEmail: "ciphertext-email", phoneHash: "hash" },
        customer: { 고객명: "홍길동", 전화번호: "01012345678", 이메일: "hong@example.com" },
      }),
    ).toEqual({
      encryptedPhone: "[REDACTED]",
      phone: "[REDACTED]",
      email: "[REDACTED]",
      nested: { encryptedEmail: "[REDACTED]", phoneHash: "[REDACTED]" },
      customer: { 고객명: "[REDACTED]", 전화번호: "[REDACTED]", 이메일: "[REDACTED]" },
    });
  });

  it("writes an audit record without plaintext contacts", async () => {
    const create = vi.fn().mockResolvedValue({ id: "audit-1" });
    const tx = { auditLog: { create } } as unknown as Prisma.TransactionClient;

    await appendAudit(tx, {
      actorId: "admin-1",
      leadId: "LF-202609-000001",
      entityType: "LeadContact",
      entityId: "contact-1",
      action: "CREATE",
      summary: "고객 연락처 등록",
      after: { phone: "01012345678", email: "hong@example.com" },
    });

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        afterJson: { phone: "[REDACTED]", email: "[REDACTED]" },
      }),
    });
  });
});
