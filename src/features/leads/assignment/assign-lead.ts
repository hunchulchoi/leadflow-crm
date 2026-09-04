import { AssignmentType, LeadStatus, type Prisma } from "@prisma/client";

import { appendAudit } from "@/lib/audit";

import { selectAssignee } from "./select-assignee";

function seoulStartOfDay(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("Unable to calculate Seoul assignment day");
  return new Date(`${year}-${month}-${day}T00:00:00+09:00`);
}

export async function assignLead(tx: Prisma.TransactionClient, leadId: string, actor: { id: string }) {
  const dayStart = seoulStartOfDay();
  const [lead, users] = await Promise.all([
    tx.lead.findUniqueOrThrow({ where: { id: leadId }, select: { assignedUserId: true, openPoolRound: true } }),
    tx.user.findMany({
      where: { role: "SALES_REP" },
      select: { id: true, isActive: true, isWorking: true, assignmentsAsAssignee: { where: { occurredAt: { gte: dayStart } }, orderBy: { occurredAt: "asc" }, select: { occurredAt: true } } },
    }),
  ]);
  const assigneeId = selectAssignee(users.map((user) => ({ id: user.id, isActive: user.isActive, isWorking: user.isWorking, dailyAssignments: user.assignmentsAsAssignee.length, lastAssignedAt: user.assignmentsAsAssignee.at(-1)?.occurredAt ?? null })));
  if (!assigneeId) return null;

  const round = (await tx.assignment.count({ where: { leadId } })) + 1;
  const assignment = await tx.assignment.create({ data: { leadId, assigneeId, previousAssigneeId: lead.assignedUserId, actorId: actor.id, type: AssignmentType.AUTO, round, reason: "신규 리드 자동 배정", createdById: actor.id, updatedById: actor.id } });
  await tx.lead.update({ where: { id: leadId }, data: { assignedUserId: assigneeId, status: LeadStatus.ASSIGNED, version: { increment: 1 }, updatedById: actor.id } });
  await appendAudit(tx, { actorId: actor.id, leadId, entityType: "Assignment", entityId: assignment.id, action: "AUTO_ASSIGN", summary: "신규 리드 자동 배정", after: { assigneeId, round, type: AssignmentType.AUTO } });
  return assignment;
}
