import { describe, expect, it } from "vitest";

import { selectAssignee } from "@/features/leads/assignment/select-assignee";

describe("selectAssignee", () => {
  it("selects the active working salesperson with the lowest daily assignment count", () => {
    expect(selectAssignee([
      { id: "rep-a", isActive: true, isWorking: true, dailyAssignments: 4, lastAssignedAt: new Date("2026-09-04T08:00:00Z") },
      { id: "rep-b", isActive: true, isWorking: true, dailyAssignments: 2, lastAssignedAt: new Date("2026-09-04T09:00:00Z") },
    ])).toBe("rep-b");
  });

  it("breaks equal counts by the oldest last assignment", () => {
    expect(selectAssignee([
      { id: "rep-a", isActive: true, isWorking: true, dailyAssignments: 1, lastAssignedAt: new Date("2026-09-04T08:00:00Z") },
      { id: "rep-b", isActive: true, isWorking: true, dailyAssignments: 1, lastAssignedAt: new Date("2026-09-04T07:00:00Z") },
    ])).toBe("rep-b");
  });

  it("excludes inactive or non-working users and returns null without an eligible owner", () => {
    expect(selectAssignee([
      { id: "inactive", isActive: false, isWorking: true, dailyAssignments: 0, lastAssignedAt: null },
      { id: "away", isActive: true, isWorking: false, dailyAssignments: 0, lastAssignedAt: null },
    ])).toBeNull();
  });
});
