import { describe, expect, it } from "vitest";

import { evaluateOpenEligibility } from "@/features/open-pool/evaluate";

const now = new Date("2026-09-04T12:00:00+09:00");
const policy = { absenceThreshold: 3, inactivityHours: 24, enabled: true };

describe("open-pool eligibility", () => {
  it("opens on third absence or 24-hour inactivity", () => {
    expect(evaluateOpenEligibility({ status: "IN_CONTACT", absenceCount: 3, lastContactAt: new Date("2026-09-04T10:00:00+09:00") }, policy, now)).toBe("THIRD_ABSENCE");
    expect(evaluateOpenEligibility({ status: "ASSIGNED", absenceCount: 0, lastContactAt: new Date("2026-09-03T11:00:00+09:00") }, policy, now)).toBe("INACTIVITY");
  });

  it("does not open when disabled or after contract completion", () => {
    expect(evaluateOpenEligibility({ status: "CONTRACTED", absenceCount: 5, lastContactAt: null }, policy, now)).toBeNull();
    expect(evaluateOpenEligibility({ status: "ASSIGNED", absenceCount: 5, lastContactAt: null }, { ...policy, enabled: false }, now)).toBeNull();
  });
});
