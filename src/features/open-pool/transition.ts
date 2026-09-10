import { ConsultationType, LeadStatus, OpenPoolEventType } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

import { evaluateOpenEligibility } from "./evaluate";
import { getOpenTransitionPolicy } from "./quota";

const absenceTypes = new Set<ConsultationType>([ConsultationType.ABSENCE_1, ConsultationType.ABSENCE_2, ConsultationType.ABSENCE_3]);
const terminalStatuses: LeadStatus[] = [LeadStatus.CONTRACTED, LeadStatus.DELIVERED, LeadStatus.CANCELLED];

export async function transitionEligibleLeads(now = new Date(), policy?: { absenceThreshold: number; inactivityHours: number; enabled: boolean }): Promise<{ openedLeadIds: string[] }> {
  const resolvedPolicy = policy ?? await getOpenTransitionPolicy();
  const candidates = await prisma.lead.findMany({
    where: { status: { notIn: [...terminalStatuses, LeadStatus.OPEN_POOL] } },
    include: { consultationEvents: { orderBy: { occurredAt: "desc" }, select: { type: true, occurredAt: true } } },
  });
  const openedLeadIds: string[] = [];

  for (const candidate of candidates) {
    const absenceCount = candidate.consultationEvents.filter((event) => absenceTypes.has(event.type)).length;
    const reason = evaluateOpenEligibility({ status: candidate.status, absenceCount, lastContactAt: candidate.consultationEvents[0]?.occurredAt ?? null }, resolvedPolicy, now);
    if (!reason) continue;

    const opened = await prisma.$transaction(async (tx) => {
      const current = await tx.lead.findUniqueOrThrow({ where: { id: candidate.id }, select: { status: true, openPoolRound: true } });
      if (current.status === LeadStatus.OPEN_POOL || terminalStatuses.includes(current.status)) return false;
      const updated = await tx.lead.updateMany({ where: { id: candidate.id, status: current.status }, data: { status: LeadStatus.OPEN_POOL, assignedUserId: null, nextActionAt: null, openPoolRound: { increment: 1 }, version: { increment: 1 } } });
      if (updated.count !== 1) return false;
      const event = await tx.openPoolEvent.create({ data: { leadId: candidate.id, type: OpenPoolEventType.AUTO_OPEN, round: current.openPoolRound + 1, reason, createdById: null, updatedById: null } });
      await appendAudit(tx, { leadId: candidate.id, entityType: "OpenPoolEvent", entityId: event.id, action: "AUTO_OPEN", summary: "오픈DB 자동 전환", after: { round: current.openPoolRound + 1, reason } });
      return true;
    });
    if (opened) openedLeadIds.push(candidate.id);
  }

  return { openedLeadIds };
}
