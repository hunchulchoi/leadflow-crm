import { describe, expect, it, vi } from "vitest";

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: { auditLog: { findMany } } }));

import { listAuditLogs } from "@/features/audit/query";

describe("audit log query", () => {
  it("applies actor, entity, lead, and date filters without selecting sensitive JSON", async () => {
    findMany.mockResolvedValue([]);
    await listAuditLogs({ actorId: "actor-1", entityType: "User", leadId: "LF-1", from: "2026-09-01", to: "2026-09-02" });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ actorId: "actor-1", entityType: "User", leadId: "LF-1", createdAt: { gte: new Date("2026-09-01T00:00:00.000Z"), lt: new Date("2026-09-03T00:00:00.000Z") } }), select: expect.not.objectContaining({ beforeJson: true, afterJson: true }) }));
  });

  it("searches an actor by name or email and action without selecting sensitive JSON", async () => {
    findMany.mockResolvedValue([]);
    await listAuditLogs({ actor: "관리자", action: "UPDATE" });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ action: "UPDATE", actor: { is: { OR: [{ name: { contains: "관리자", mode: "insensitive" } }, { email: { contains: "관리자", mode: "insensitive" } }] } } }) }));
  });
});
