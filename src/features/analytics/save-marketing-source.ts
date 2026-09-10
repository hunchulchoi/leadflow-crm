import { Role } from "@prisma/client";

import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function saveMarketingSource(input: { media: string; campaign: string }, actor: { id: string; role: Role }) {
  const media = input.media.trim();
  const campaign = input.campaign.trim();
  if (actor.role !== "ADMIN") throw new Error("관리자만 매체 기준정보를 관리할 수 있습니다.");
  if (!media || media.length > 80 || !campaign || campaign.length > 160) throw new Error("매체와 캠페인명을 확인해 주세요.");

  return prisma.$transaction(async (tx) => {
    const existing = await tx.marketingSource.findUnique({ where: { media_campaign: { media, campaign } } });
    const source = await tx.marketingSource.upsert({
      where: { media_campaign: { media, campaign } },
      create: { media, campaign, createdById: actor.id, updatedById: actor.id },
      update: { updatedById: actor.id },
    });
    if (!existing) await appendAudit(tx, { actorId: actor.id, entityType: "MarketingSource", entityId: source.id, action: "CREATE", summary: "광고 매체·캠페인 기준정보 등록", after: { media, campaign } });
    return source;
  });
}

function normalize(input: { media: string; campaign: string }) {
  const media = input.media.trim(); const campaign = input.campaign.trim();
  if (!media || media.length > 80 || !campaign || campaign.length > 160) throw new Error("매체와 캠페인명을 확인해 주세요.");
  return { media, campaign };
}

export async function updateMarketingSource(id: string, input: { media: string; campaign: string }, actor: { id: string; role: Role }) {
  if (actor.role !== "ADMIN") throw new Error("관리자만 매체 기준정보를 관리할 수 있습니다.");
  const value = normalize(input);
  return prisma.$transaction(async (tx) => {
    const before = await tx.marketingSource.findUnique({ where: { id } });
    if (!before) throw new Error("기준정보를 찾을 수 없습니다.");
    const source = await tx.marketingSource.update({ where: { id }, data: { ...value, updatedById: actor.id } });
    await appendAudit(tx, { actorId: actor.id, entityType: "MarketingSource", entityId: id, action: "UPDATE", summary: "광고 매체·캠페인 기준정보 수정", before: { media: before.media, campaign: before.campaign }, after: value });
    return source;
  });
}

export async function deleteMarketingSource(id: string, actor: { id: string; role: Role }) {
  if (actor.role !== "ADMIN") throw new Error("관리자만 매체 기준정보를 관리할 수 있습니다.");
  return prisma.$transaction(async (tx) => {
    const before = await tx.marketingSource.findUnique({ where: { id } });
    if (!before) throw new Error("기준정보를 찾을 수 없습니다.");
    await tx.marketingSource.delete({ where: { id } });
    await appendAudit(tx, { actorId: actor.id, entityType: "MarketingSource", entityId: id, action: "DELETE", summary: "광고 매체·캠페인 기준정보 삭제", before: { media: before.media, campaign: before.campaign } });
  });
}
