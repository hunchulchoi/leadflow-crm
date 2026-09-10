import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnalyticsReport } from "@/components/analytics/analytics-report";

describe("analytics page", () => {
  it("shows empty metrics without invented counts or CPA", () => {
    render(<AnalyticsReport report={{ rows: [], daily: [], leads: [] }} />);
    expect(screen.getByText("고유 리드 전환 현황")).toBeTruthy();
    expect(screen.getByText("매체별 성과")).toBeTruthy();
    expect(screen.getByText("선택한 월에 등록된 리드가 없습니다.")).toBeTruthy();
  });
});
