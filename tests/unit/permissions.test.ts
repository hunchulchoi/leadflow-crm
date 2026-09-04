import { describe, expect, it } from "vitest";

import { canManageSystem, canViewLead } from "@/features/auth/permissions";

const admin = { id: "admin-1", role: "ADMIN" as const };
const owner = { id: "rep-1", role: "SALES_REP" as const };
const otherRep = { id: "rep-2", role: "SALES_REP" as const };

describe("lead visibility permissions", () => {
  it("allows administrators to view every lead", () => {
    expect(canViewLead(admin, { assignedUserId: "rep-1" })).toBe(true);
    expect(canViewLead(admin, { assignedUserId: null })).toBe(true);
  });

  it("allows a sales rep to view their assigned lead only", () => {
    expect(canViewLead(owner, { assignedUserId: "rep-1" })).toBe(true);
    expect(canViewLead(otherRep, { assignedUserId: "rep-1" })).toBe(false);
    expect(canViewLead(owner, { assignedUserId: null })).toBe(false);
  });

  it("limits system administration to administrators", () => {
    expect(canManageSystem(admin)).toBe(true);
    expect(canManageSystem(owner)).toBe(false);
  });
});
