import { DeliveryStatus, LeadStatus } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function saveDelivery(input: { contractId: string; scheduledDate?: Date; completedDate?: Date }, actor: { id: string }) {
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.findUniqueOrThrow({ where: { id: input.contractId }, select: { leadId: true } });
    const status = input.completedDate ? DeliveryStatus.COMPLETED : DeliveryStatus.PENDING;
    const delivery = await tx.delivery.upsert({ where: { contractId: input.contractId }, create: { contractId: input.contractId, status, scheduledDate: input.scheduledDate, completedDate: input.completedDate, createdById: actor.id, updatedById: actor.id }, update: { status, scheduledDate: input.scheduledDate, completedDate: input.completedDate, updatedById: actor.id } });
    if (status === DeliveryStatus.COMPLETED) await tx.lead.update({ where: { id: contract.leadId }, data: { status: LeadStatus.DELIVERED, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: contract.leadId, entityType: "Delivery", entityId: delivery.id, action: "SAVE", summary: "출고 정보 저장", after: { status, scheduledDate: input.scheduledDate?.toISOString(), completedDate: input.completedDate?.toISOString() } });
    return delivery;
  });
}
