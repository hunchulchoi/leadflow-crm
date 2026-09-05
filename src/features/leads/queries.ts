import type { Prisma } from "@prisma/client";

import type { SessionUser } from "@/features/auth/permissions";
import { canViewLead } from "@/features/auth/permissions";
import { hashPhone, requireContactKeys } from "@/lib/crypto/contact-crypto";
import { prisma } from "@/lib/db";

import { normalizeHangulSearchQuery } from "./search/hangul-search";

export async function listVisibleLeads(filters: { query?: string; status?: string }, actor: SessionUser) {
  const where: Prisma.LeadWhereInput = actor.role === "ADMIN" ? {} : { assignedUserId: actor.id };
  if (filters.status) where.status = filters.status as never;
  if (filters.query?.trim()) {
    const search = normalizeHangulSearchQuery(filters.query);
    if (search.kind === "phone") {
      where.contact = { is: { phoneHash: hashPhone(search.value, requireContactKeys().hashKey) } };
    } else if (search.kind === "choseong") {
      where.OR = [{ contact: { is: { nameChoseong: { contains: search.value } } } }, { vehicle: { is: { carModelChoseong: { contains: search.value } } } }];
    } else {
      where.OR = [{ contact: { is: { nameSearch: { contains: search.value } } } }, { vehicle: { is: { carModelSearch: { contains: search.value } } } }];
    }
  }
  return prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, include: { contact: { select: { name: true } }, vehicle: { select: { carModel: true } }, sources: { where: { isFirstTouch: true }, select: { media: true } }, assignedUser: { select: { name: true } } } });
}

export async function getLeadWorkspace(leadId: string, actor: SessionUser) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: {
      contact: { select: { name: true } },
      vehicle: true,
      sources: { orderBy: { createdAt: "asc" } },
      assignedUser: { select: { name: true } },
      assignments: { orderBy: { occurredAt: "asc" }, include: { assignee: { select: { name: true } }, previousAssignee: { select: { name: true } } } },
      consultationEvents: { orderBy: { occurredAt: "asc" }, include: { user: { select: { name: true } } } },
      openPoolEvents: { orderBy: { occurredAt: "asc" }, include: { user: { select: { name: true } } } },
      contracts: { orderBy: { createdAt: "asc" }, include: { contractOwner: { select: { name: true } }, delivery: true } },
    },
  });
  return lead && canViewLead(actor, lead) ? lead : null;
}
