import { Prisma } from "@prisma/client";

import { createLead } from "@/features/leads/create-lead";
import type { CreateLeadInput } from "@/features/leads/schemas";
import { prisma } from "@/lib/db";

type WebhookInput = {
  provider: string;
  externalId: string;
  actorId: string;
  payload: CreateLeadInput;
};

export async function ingestWebhook(input: WebhookInput): Promise<{ leadId: string; duplicate: boolean }> {
  try {
    await prisma.webhookReceipt.create({
      data: { provider: input.provider, externalId: input.externalId, status: "PROCESSING", payload: input.payload },
    });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") throw error;
    const receipt = await prisma.webhookReceipt.findUniqueOrThrow({ where: { provider_externalId: { provider: input.provider, externalId: input.externalId } } });
    if (receipt.leadId) return { leadId: receipt.leadId, duplicate: true };
    throw new Error("동일 외부 ID의 Webhook 처리가 진행 중이거나 실패했습니다.");
  }

  try {
    const result = await createLead({ ...input.payload, source: { ...input.payload.source, externalId: input.externalId } }, { id: input.actorId });
    await prisma.webhookReceipt.update({ where: { provider_externalId: { provider: input.provider, externalId: input.externalId } }, data: { status: "COMPLETED", leadId: result.leadId, updatedById: input.actorId } });
    return { leadId: result.leadId, duplicate: false };
  } catch (error) {
    await prisma.webhookReceipt.update({ where: { provider_externalId: { provider: input.provider, externalId: input.externalId } }, data: { status: "FAILED", failureReason: error instanceof Error ? error.message : "Unknown ingestion failure", updatedById: input.actorId } });
    throw error;
  }
}
