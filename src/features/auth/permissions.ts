import type { Role } from "@prisma/client";

export type SessionUser = {
  id: string;
  role: Role;
};

export type LeadAccessTarget = {
  assignedUserId: string | null;
};

export function canViewLead(user: SessionUser, lead: LeadAccessTarget): boolean {
  return user.role === "ADMIN" || lead.assignedUserId === user.id;
}

export function canManageSystem(user: SessionUser): boolean {
  return user.role === "ADMIN";
}
