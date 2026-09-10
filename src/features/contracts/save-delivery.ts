import { DeliveryStatus, LeadStatus } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { SessionUser } from "@/features/auth/permissions";

export class DeliveryConflictError extends Error {}

export async function correctCompletedDelivery(input: { contractId: string; completedDate: Date }, actor: SessionUser) {
  if (actor.role !== "ADMIN") throw new DeliveryConflictError("관리자만 출고 완료일을 정정할 수 있습니다.");
  if (!(input.completedDate instanceof Date) || Number.isNaN(input.completedDate.getTime())) throw new DeliveryConflictError("출고 완료일을 확인해 주세요.");
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Contract" WHERE id = ${input.contractId} FOR UPDATE`;
    const contract = await tx.contract.findUniqueOrThrow({ where: { id: input.contractId }, select: { leadId: true } });
    const delivery = await tx.delivery.findUniqueOrThrow({ where: { contractId: input.contractId } });
    if (delivery.status !== DeliveryStatus.COMPLETED) throw new DeliveryConflictError("출고 완료된 계약만 정정할 수 있습니다.");
    const corrected = await tx.delivery.update({ where: { id: delivery.id }, data: { completedDate: input.completedDate, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: contract.leadId, entityType: "Delivery", entityId: delivery.id, action: "CORRECT_COMPLETED_DATE", summary: "출고 완료일 관리자 정정", before: { completedDate: delivery.completedDate?.toISOString() }, after: { completedDate: input.completedDate.toISOString() } });
    return corrected;
  });
}

export async function saveDelivery(input: { contractId: string; scheduledDate?: Date; completedDate?: Date }, actor: SessionUser) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Contract" WHERE id = ${input.contractId} FOR UPDATE`;
    const contract = await tx.contract.findUniqueOrThrow({ where: { id: input.contractId }, select: { leadId: true, status: true, contractOwnerId: true } });
    if (actor.role !== "ADMIN" && contract.contractOwnerId !== actor.id) throw new DeliveryConflictError("계약 담당자만 출고를 처리할 수 있습니다.");
    if (contract.status !== "COMPLETED") throw new DeliveryConflictError("완료된 계약만 출고 처리할 수 있습니다.");
    const existing = await tx.delivery.findUnique({ where: { contractId: input.contractId } });
    if (existing?.status === "COMPLETED") {
      if (existing.completedDate?.getTime() === input.completedDate?.getTime()) return existing;
      throw new DeliveryConflictError("이미 출고 완료된 계약입니다. 출고일 변경은 관리자 확인이 필요합니다.");
    }
    const status = input.completedDate ? DeliveryStatus.COMPLETED : DeliveryStatus.PENDING;
    const delivery = await tx.delivery.upsert({ where: { contractId: input.contractId }, create: { contractId: input.contractId, status, scheduledDate: input.scheduledDate, completedDate: input.completedDate, createdById: actor.id, updatedById: actor.id }, update: { status, scheduledDate: input.scheduledDate, completedDate: input.completedDate, updatedById: actor.id } });
    if (status === DeliveryStatus.COMPLETED) await tx.lead.update({ where: { id: contract.leadId }, data: { status: LeadStatus.DELIVERED, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: contract.leadId, entityType: "Delivery", entityId: delivery.id, action: "SAVE", summary: "출고 정보 저장", after: { status, scheduledDate: input.scheduledDate?.toISOString(), completedDate: input.completedDate?.toISOString() } });
    return delivery;
  });
}
