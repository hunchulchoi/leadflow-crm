import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AnalyticsPage from "@/app/analytics/page";

describe("analytics page", () => {
  it("shows a funnel, trend, source comparison, and metric definitions", () => {
    render(<AnalyticsPage />);

    expect(screen.getAllByRole("heading", { name: "통계" })).not.toHaveLength(0);
    expect(screen.getByText("광고 성과 퍼널")).toBeTruthy();
    expect(screen.getByText("7일 계약 추이")).toBeTruthy();
    expect(screen.getByText("매체별 성과")).toBeTruthy();
    expect(screen.getByText("지표 계산 기준")).toBeTruthy();
  });
});
