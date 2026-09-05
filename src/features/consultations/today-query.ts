import type { Prisma } from "@prisma/client";

import type { SessionUser } from "@/features/auth/permissions";
import { prisma } from "@/lib/db";

export async function getTodayQueue(actor: SessionUser, now = new Date()) {
  const where: Prisma.LeadWhereInput = {
    nextActionAt: { lte: now },
    ...(actor.role === "ADMIN" ? {} : { assignedUserId: actor.id }),
  };

  return prisma.lead.findMany({
    where,
    orderBy: { nextActionAt: "asc" },
    include: {
      contact: { select: { name: true } },
      vehicle: { select: { carModel: true } },
      sources: { where: { isFirstTouch: true }, select: { media: true } },
    },
  });
}
