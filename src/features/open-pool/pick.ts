import { AssignmentType, LeadStatus, OpenPoolEventType } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

function seoulStartOfDay(now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("Unable to calculate Seoul pick day");
  return new Date(`${year}-${month}-${day}T00:00:00+09:00`);
}

export async function pickOpenLead(leadId: string, actor: { id: string }, dailyLimit: number): Promise<{ status: "PICKED" | "ALREADY_PICKED" | "LIMIT_REACHED" }> {
  return prisma.$transaction(async (tx) => {
    // Serialize this user's quota checks, including picks of different leads.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${actor.id} FOR UPDATE`;
    const pickedToday = await tx.openPoolEvent.count({ where: { userId: actor.id, type: OpenPoolEventType.PICK, occurredAt: { gte: seoulStartOfDay() } } });
    if (pickedToday >= dailyLimit) return { status: "LIMIT_REACHED" };
    const lead = await tx.lead.findUniqueOrThrow({ where: { id: leadId }, select: { openPoolRound: true } });
    const claimed = await tx.lead.updateMany({ where: { id: leadId, status: LeadStatus.OPEN_POOL }, data: { status: LeadStatus.ASSIGNED, assignedUserId: actor.id, version: { increment: 1 }, updatedById: actor.id } });
    if (claimed.count !== 1) return { status: "ALREADY_PICKED" };
    const round = (await tx.assignment.count({ where: { leadId } })) + 1;
    const assignment = await tx.assignment.create({ data: { leadId, assigneeId: actor.id, actorId: actor.id, type: AssignmentType.OPEN_PICK, round, reason: "오픈DB Pick", createdById: actor.id, updatedById: actor.id } });
    await tx.openPoolEvent.create({ data: { leadId, userId: actor.id, type: OpenPoolEventType.PICK, round: lead.openPoolRound, reason: "오픈DB Pick", createdById: actor.id, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId, entityType: "OpenPoolEvent", entityId: assignment.id, action: "PICK", summary: "오픈DB Pick", after: { round: lead.openPoolRound } });
    return { status: "PICKED" };
  });
}
