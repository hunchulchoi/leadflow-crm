import { describe, expect, it } from "vitest";

import { buildEmployeeMetrics } from "@/features/analytics/metrics";

describe("buildEmployeeMetrics", () => {
  it("reports call and quote rates with average first-contact time", () => {
    const assignedAt = new Date("2026-09-10T00:00:00Z");
    const [report] = buildEmployeeMetrics([{
      userId: "rep", name: "김영업", assignmentType: "AUTO", assignedAt, completedContracts: [],
      consultations: [{ type: "CALL_SUCCESS", occurredAt: new Date("2026-09-10T00:30:00Z") }, { type: "QUOTE_SENT", occurredAt: new Date("2026-09-10T01:00:00Z") }],
    }]);
    expect(report).toMatchObject({ calls: 1, quotes: 1, callRate: 100, quoteRate: 100, firstContactMinutes: 30 });
  });
});
