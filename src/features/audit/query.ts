import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type AuditLogFilters = { actorId?: string; actor?: string; entityType?: string; action?: string; leadId?: string; from?: string; to?: string };

export async function listAuditLogs(filters: AuditLogFilters) {
  const actorSearch = filters.actor?.trim();
  const where: Prisma.AuditLogWhereInput = {
    ...(filters.actorId ? { actorId: filters.actorId } : {}),
    ...(actorSearch ? { actor: { is: { OR: [{ name: { contains: actorSearch, mode: "insensitive" } }, { email: { contains: actorSearch, mode: "insensitive" } }] } } } : {}),
    ...(filters.entityType ? { entityType: filters.entityType } : {}),
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.leadId ? { leadId: filters.leadId } : {}),
  };
  const end = filters.to ? new Date(`${filters.to}T00:00:00.000Z`) : undefined;
  if (end) end.setUTCDate(end.getUTCDate() + 1);
  if (filters.from || end) where.createdAt = { ...(filters.from ? { gte: new Date(`${filters.from}T00:00:00.000Z`) } : {}), ...(end ? { lt: end } : {}) };
  return prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, select: { id: true, actorId: true, leadId: true, entityType: true, entityId: true, action: true, summary: true, createdAt: true, actor: { select: { name: true, email: true } } } });
}
