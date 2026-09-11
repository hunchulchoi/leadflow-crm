import { cleanup, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnalyticsReport } from "@/components/analytics/analytics-report";
import { buildMediaMetrics } from "@/features/analytics/metrics";

describe("analytics page", () => {
  it("shows empty metrics without invented counts or CPA", () => {
    render(<AnalyticsReport report={{ rows: [], daily: [], leads: [] }} />);
    expect(screen.getByText("고유 리드 전환 현황")).toBeTruthy();
    expect(screen.getByText("매체별 성과")).toBeTruthy();
    expect(screen.getByText("입력 광고비")).toBeTruthy();
    expect(screen.getByText("선택한 월에 등록된 리드가 없습니다.")).toBeTruthy();
    expect(screen.getByLabelText("유입 리드 0건, 통화 성공 0건, 견적 발송 0건, 계약 전환 0건")).toBeTruthy();
  });

  it("does not present partial ad spend as an overall CPA", () => {
    cleanup();
    const entries = ["매체 A", "매체 B"].map((media) => ({ media, leadId: media, called: true, quoted: true, completedContracts: [{ revenue: 1000, contributionMargin: 500 }], cancelledContracts: 0 }));
    const rows = buildMediaMetrics(entries, { "매체 A": 10000 }).map((row) => ({ ...row, converted: 1 }));
    render(<AnalyticsReport report={{ rows, daily: [], leads: entries.map((entry) => ({ id: entry.leadId, media: entry.media, called: true, quoted: true, converted: true })) }} />);
    const metrics = screen.getByRole("region", { name: "광고비 핵심 지표" });
    expect(within(metrics).getByText("계산 불가")).toBeTruthy();
    expect(within(metrics).queryByText("5,000원")).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain("매체 B");
  });
});
