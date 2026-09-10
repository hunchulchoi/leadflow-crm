import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { listAuditLogs } from "@/features/audit/query";

const prefix = `audit_query_${Date.now()}`;
const actorId = `${prefix}_actor`;

describe("audit query", () => {
  afterAll(async () => { await prisma.auditLog.deleteMany({ where: { actorId } }); await prisma.user.deleteMany({ where: { id: actorId } }); await prisma.$disconnect(); });
  it("returns only the requested actor and entity records", async () => {
    await prisma.user.create({ data: { id: actorId, email: `${prefix}@example.test`, name: "감사 관리자", passwordHash: "unused", role: Role.ADMIN } });
    await prisma.auditLog.createMany({ data: [{ actorId, entityType: "User", entityId: "u-1", action: "UPDATE", summary: "사용자 변경" }, { actorId, entityType: "Lead", entityId: "LF-1", action: "CREATE", summary: "리드 생성" }] });
    const logs = await listAuditLogs({ actorId, entityType: "User" });
    expect(logs).toHaveLength(1); expect(logs[0]).toMatchObject({ entityType: "User", action: "UPDATE" }); expect(logs[0]).not.toHaveProperty("beforeJson");
  });
});
