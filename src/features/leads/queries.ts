import type { Prisma } from "@prisma/client";

import type { SessionUser } from "@/features/auth/permissions";
import { canViewLead } from "@/features/auth/permissions";
import { hashPhone, requireContactKeys } from "@/lib/crypto/contact-crypto";
import { prisma } from "@/lib/db";

import { normalizeHangulSearchQuery } from "./search/hangul-search";

export async function listVisibleLeads(filters: { query?: string; status?: string; sort?: "newest" | "oldest" | "next-action" }, actor: SessionUser) {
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
  const orderBy: Prisma.LeadOrderByWithRelationInput | Prisma.LeadOrderByWithRelationInput[] = filters.sort === "oldest" ? { createdAt: "asc" } : filters.sort === "next-action" ? [{ nextActionAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }] : { createdAt: "desc" };
  return prisma.lead.findMany({ where, orderBy, include: { contact: { select: { name: true } }, vehicle: { select: { carModel: true } }, sources: { where: { isFirstTouch: true }, select: { media: true } }, assignedUser: { select: { name: true } } } });
}

const gridSorts = ["createdAt", "customer", "vehicle", "assignee", "status"] as const;
type GridSort = (typeof gridSorts)[number];

export async function listVisibleLeadPage(filters: { query?: string; status?: string; sort?: string; desc?: boolean; page?: number; pageSize?: number }, actor: SessionUser) {
  const page = Math.max(0, Math.floor(filters.page ?? 0));
  const pageSize = Math.min(50, Math.max(10, Math.floor(filters.pageSize ?? 25)));
  const where: Prisma.LeadWhereInput = actor.role === "ADMIN" ? {} : { assignedUserId: actor.id };
  if (filters.status) where.status = filters.status as never;
  if (filters.query?.trim()) {
    const search = normalizeHangulSearchQuery(filters.query);
    if (search.kind === "phone") where.contact = { is: { phoneHash: hashPhone(search.value, requireContactKeys().hashKey) } };
    else if (search.kind === "choseong") where.OR = [{ contact: { is: { nameChoseong: { contains: search.value } } } }, { vehicle: { is: { carModelChoseong: { contains: search.value } } } }];
    else where.OR = [{ contact: { is: { nameSearch: { contains: search.value } } } }, { vehicle: { is: { carModelSearch: { contains: search.value } } } }];
  }
  const sort = gridSorts.includes(filters.sort as GridSort) ? filters.sort as GridSort : "createdAt";
  const direction = filters.desc === false ? "asc" : "desc";
  const orderBy: Prisma.LeadOrderByWithRelationInput = sort === "customer" ? { contact: { name: direction } } : sort === "vehicle" ? { vehicle: { carModel: direction } } : sort === "assignee" ? { assignedUser: { name: direction } } : { [sort]: direction };
  const include = { contact: { select: { name: true } }, vehicle: { select: { carModel: true } }, sources: { where: { isFirstTouch: true }, select: { media: true } }, assignedUser: { select: { name: true } } } as const;
  const [items, total] = await prisma.$transaction([prisma.lead.findMany({ where, orderBy, skip: page * pageSize, take: pageSize, include }), prisma.lead.count({ where })]);
  return { items, total, page, pageSize };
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
