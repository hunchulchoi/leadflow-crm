import { describe, expect, it } from "vitest";

import { buildMediaMetrics } from "@/features/analytics/metrics";

describe("canonical media metrics", () => {
  it("uses first-touch media and excludes cancelled contracts from conversion and revenue", () => {
    const metrics = buildMediaMetrics([
      { media: "네이버", leadId: "L1", called: true, quoted: true, completedContracts: [{ revenue: 1_000_000, contributionMargin: 300_000 }], cancelledContracts: 0 },
      { media: "네이버", leadId: "L2", called: true, quoted: false, completedContracts: [], cancelledContracts: 1 },
    ], { 네이버: 1_200_000 });

    expect(metrics[0]).toMatchObject({ media: "네이버", leads: 2, calls: 2, quotes: 1, contracts: 1, revenue: 1_000_000, contributionMargin: 300_000, cancelledContracts: 1, contractRate: 50, spend: 1_200_000, costPerLead: 600_000, costPerCall: 600_000, costPerQuote: 1_200_000, cpa: 1_200_000 });
  });
});
