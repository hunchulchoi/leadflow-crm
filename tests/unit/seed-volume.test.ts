import { describe, expect, it } from "vitest";
import { planDemoLeads } from "../../prisma/seed-volume";

describe("demo volume seed plan", () => {
  it("creates 80 deterministic leads split across August and September", () => {
    const plans = planDemoLeads();
    expect(plans).toHaveLength(80);
    expect(plans.filter((plan) => plan.id.includes("202608"))).toHaveLength(32);
    expect(plans.filter((plan) => plan.id.includes("202609"))).toHaveLength(48);
    expect(planDemoLeads().map((plan) => plan.id)).toEqual(plans.map((plan) => plan.id));
    expect(new Set(plans.map((plan) => plan.media)).size).toBeGreaterThan(3);
  });
});
