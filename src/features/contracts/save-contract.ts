import { ContractStatus, LeadStatus } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function saveContract(input: { leadId: string; ownerId: string; status: ContractStatus; contractDate?: Date; contractAmount?: number; revenue?: number; contributionMargin?: number }, actor: { id: string }) {
  if (input.status === ContractStatus.COMPLETED && !input.contractDate) throw new Error("계약 완료일을 입력해 주세요.");
  for (const amount of [input.contractAmount, input.revenue, input.contributionMargin]) if (amount !== undefined && (!Number.isInteger(amount) || amount < 0)) throw new Error("금액은 0 이상의 정수 원 단위여야 합니다.");
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.create({ data: { leadId: input.leadId, contractOwnerId: input.ownerId, status: input.status, contractDate: input.contractDate, contractAmount: input.contractAmount, revenue: input.revenue, contributionMargin: input.contributionMargin, createdById: actor.id, updatedById: actor.id } });
    await tx.lead.update({ where: { id: input.leadId }, data: { status: LeadStatus.CONTRACTED, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: input.leadId, entityType: "Contract", entityId: contract.id, action: "CREATE", summary: "계약 등록", after: { status: input.status, contractAmount: input.contractAmount, revenue: input.revenue, contributionMargin: input.contributionMargin } });
    return contract;
  });
}

export async function completeContract(input: { contractId: string; contractDate: Date; revenue?: number; contributionMargin?: number }, actor: { id: string }) {
  if (!(input.contractDate instanceof Date) || Number.isNaN(input.contractDate.getTime())) throw new Error("계약 완료일을 입력해 주세요.");
  for (const amount of [input.revenue, input.contributionMargin]) if (amount !== undefined && (!Number.isInteger(amount) || amount < 0)) throw new Error("금액은 0 이상의 정수 원 단위여야 합니다.");
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.update({ where: { id: input.contractId }, data: { status: ContractStatus.COMPLETED, contractDate: input.contractDate, revenue: input.revenue, contributionMargin: input.contributionMargin, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: contract.leadId, entityType: "Contract", entityId: contract.id, action: "COMPLETE", summary: "계약 완료", after: { contractDate: input.contractDate.toISOString(), revenue: input.revenue, contributionMargin: input.contributionMargin } });
    return contract;
  });
}

export async function cancelContract(input: { contractId: string; reason: string }, actor: { id: string }) {
  if (!input.reason.trim()) throw new Error("계약 취소 사유를 입력해 주세요.");
  return prisma.$transaction(async (tx) => {
    const contract = await tx.contract.update({ where: { id: input.contractId }, data: { status: ContractStatus.CANCELLED, cancelledAt: new Date(), cancelReason: input.reason.trim(), version: { increment: 1 }, updatedById: actor.id } });
    await tx.lead.update({ where: { id: contract.leadId }, data: { status: LeadStatus.CANCELLED, version: { increment: 1 }, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, leadId: contract.leadId, entityType: "Contract", entityId: contract.id, action: "CANCEL", summary: "계약 취소", after: { reason: input.reason.trim() } });
    return contract;
  });
}
