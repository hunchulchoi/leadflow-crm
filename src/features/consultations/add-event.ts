import { ConsultationType, LeadStatus } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { SessionUser } from "@/features/auth/permissions";

export class ConsultationConflictError extends Error {}

function statusForConsultation(type: ConsultationType): LeadStatus | undefined {
  const contactTypes = new Set<ConsultationType>([ConsultationType.CALL_SUCCESS, ConsultationType.IN_CONSULTATION, ConsultationType.CALLBACK_SCHEDULED]);
  if (contactTypes.has(type)) return LeadStatus.IN_CONTACT;
  if (type === ConsultationType.QUOTE_SENT) return LeadStatus.QUOTE_SENT;
  return undefined;
}

export async function addConsultationEvent(
  input: { leadId: string; type: ConsultationType; memo?: string; channel?: string; nextActionAt?: Date; expectedVersion: number },
  actor: SessionUser,
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.lead.findUniqueOrThrow({ where: { id: input.leadId }, select: { status: true } });
    const proposedStatus = statusForConsultation(input.type);
    const protectedStage = [LeadStatus.CONTRACTED, LeadStatus.DELIVERED, LeadStatus.CANCELLED, LeadStatus.OPEN_POOL].some((status) => status === current.status);
    const nextStatus = protectedStage || (current.status === LeadStatus.QUOTE_SENT && proposedStatus === LeadStatus.IN_CONTACT) ? undefined : proposedStatus;
    const updated = await tx.lead.updateMany({
      where: { id: input.leadId, version: input.expectedVersion, ...(actor.role === "ADMIN" ? {} : { assignedUserId: actor.id }) },
      data: { ...(nextStatus ? { status: nextStatus } : {}), nextActionAt: input.nextActionAt, version: { increment: 1 }, updatedById: actor.id },
    });
    if (updated.count !== 1) throw new ConsultationConflictError("리드가 다른 작업으로 변경되었습니다. 새로고침 후 다시 시도해 주세요.");
    const event = await tx.consultationEvent.create({ data: { leadId: input.leadId, userId: actor.id, type: input.type, memo: input.memo?.trim(), channel: input.channel?.trim(), nextActionAt: input.nextActionAt, createdById: actor.id, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: input.leadId, entityType: "ConsultationEvent", entityId: event.id, action: "CREATE", summary: "상담 이력 등록", after: { type: input.type, nextActionAt: input.nextActionAt?.toISOString() } });
    return event;
  });
}
