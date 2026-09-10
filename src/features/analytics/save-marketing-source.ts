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
