import type { Prisma } from "@prisma/client";
import { LeadStatus } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { encryptContact, protectPhone, requireContactKeys } from "@/lib/crypto/contact-crypto";
import { prisma } from "@/lib/db";
import { buildHangulSearchDocument } from "@/features/leads/search/hangul-search";

import { findDuplicateLeadIds } from "./duplicate-query";
import { createLeadSchema, type CreateLeadInput } from "./schemas";

type Actor = { id: string };

function seoulYearMonth(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  if (!year || !month) throw new Error("Unable to create Lead ID date prefix");
  return `${year}${month}`;
}

async function nextLeadId(tx: Prisma.TransactionClient, now = new Date()): Promise<string> {
  const prefix = `LF-${seoulYearMonth(now)}-`;
  const latest = await tx.lead.findFirst({
    where: { id: { startsWith: prefix } },
    select: { id: true },
    orderBy: { id: "desc" },
  });
  const latestSequence = latest ? Number.parseInt(latest.id.slice(prefix.length), 10) : 0;
  return `${prefix}${String(latestSequence + 1).padStart(6, "0")}`;
}

export async function createLead(
  rawInput: CreateLeadInput,
  actor: Actor,
): Promise<{ leadId: string; duplicateCandidates: string[] }> {
  const input = createLeadSchema.parse(rawInput);
  const keys = requireContactKeys();
  const phone = protectPhone(input.phone, keys);
  const encryptedEmail = input.email ? encryptContact(input.email.toLowerCase(), keys.encryptionKey) : undefined;
  const customerName = buildHangulSearchDocument(input.customerName);
  const carModel = buildHangulSearchDocument(input.vehicle.carModel);

  return prisma.$transaction(async (tx) => {
    const duplicateCandidates = await findDuplicateLeadIds(tx, phone.phoneHash);
    const leadId = await nextLeadId(tx);

    if (input.source.campaign) {
      await tx.marketingSource.upsert({
        where: { media_campaign: { media: input.source.media, campaign: input.source.campaign } },
        create: { media: input.source.media, campaign: input.source.campaign, createdById: actor.id, updatedById: actor.id },
        update: { updatedById: actor.id },
      });
    }

    await tx.lead.create({
      data: {
        id: leadId,
        status: LeadStatus.UNASSIGNED,
        createdById: actor.id,
        updatedById: actor.id,
        contact: {
          create: {
            name: input.customerName,
            nameSearch: customerName.normalized,
            nameChoseong: customerName.choseong,
            encryptedPhone: phone.encryptedPhone,
            phoneHash: phone.phoneHash,
            encryptedEmail,
            createdById: actor.id,
            updatedById: actor.id,
          },
        },
        vehicle: {
          create: {
            carModel: input.vehicle.carModel,
            carModelSearch: carModel.normalized,
            carModelChoseong: carModel.choseong,
            trim: input.vehicle.trim,
            rentalType: input.vehicle.rentalType,
            preferredTerm: input.vehicle.preferredTerm,
            createdById: actor.id,
            updatedById: actor.id,
          },
        },
        sources: {
          create: {
            media: input.source.media,
            campaign: input.source.campaign,
            creative: input.source.creative,
            externalId: input.source.externalId,
            isFirstTouch: true,
            createdById: actor.id,
            updatedById: actor.id,
          },
        },
      },
    });

    await appendAudit(tx, {
      actorId: actor.id,
      leadId,
      entityType: "Lead",
      entityId: leadId,
      action: "CREATE",
      summary: "수기 리드 등록",
      after: { status: LeadStatus.UNASSIGNED, sourceMedia: input.source.media },
    });

    return { leadId, duplicateCandidates };
  });
}
