import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HistoryTimeline } from "@/components/leads/history-timeline";

describe("history timeline", () => {
  it("shows chronological events with actor and detail", () => {
    render(<HistoryTimeline events={[{ id: "1", occurredAt: new Date("2026-09-05"), title: "견적 발송", detail: "문자 견적 발송", actorName: "김영업" }]} />);
    expect(screen.getByText("견적 발송")).toBeTruthy();
    expect(screen.getByText("문자 견적 발송")).toBeTruthy();
    expect(screen.getByText("기록자 · 김영업")).toBeTruthy();
  });
});
