import { AssignmentType, LeadStatus, Role } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function reassignLead(input: { leadId: string; assigneeId: string; reason: string }, actor: { id: string }) {
  if (!input.reason.trim()) throw new Error("담당자 변경 사유를 입력해 주세요.");
  return prisma.$transaction(async (tx) => {
    const lead = await tx.lead.findUniqueOrThrow({ where: { id: input.leadId }, select: { assignedUserId: true } });
    if (lead.assignedUserId === input.assigneeId) throw new Error("현재 담당자와 동일합니다.");
    const assignee = await tx.user.findUniqueOrThrow({ where: { id: input.assigneeId }, select: { isActive: true, role: true } });
    if (!assignee.isActive || assignee.role !== Role.SALES_REP) throw new Error("활성 영업사원만 담당자로 지정할 수 있습니다.");
    const round = (await tx.assignment.count({ where: { leadId: input.leadId } })) + 1;
    const assignment = await tx.assignment.create({ data: { leadId: input.leadId, assigneeId: input.assigneeId, previousAssigneeId: lead.assignedUserId, actorId: actor.id, type: AssignmentType.MANUAL, round, reason: input.reason.trim(), createdById: actor.id, updatedById: actor.id } });
    await tx.lead.update({ where: { id: input.leadId }, data: { assignedUserId: input.assigneeId, status: LeadStatus.ASSIGNED, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: input.leadId, entityType: "Assignment", entityId: assignment.id, action: "MANUAL_REASSIGN", summary: "담당자 수동 변경", before: { assigneeId: lead.assignedUserId }, after: { assigneeId: input.assigneeId, round, reason: input.reason.trim() } });
    return assignment;
  });
}
