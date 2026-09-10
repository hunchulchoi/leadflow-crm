import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

const { requireUser, prisma } = vi.hoisted(() => ({ requireUser: vi.fn(), prisma: { lead: { count: vi.fn(), findMany: vi.fn() }, consultationEvent: { count: vi.fn() }, contract: { count: vi.fn() } } }));
vi.mock("@/features/auth/require-user", () => ({ requireUser }));
vi.mock("@/lib/db", () => ({ prisma }));
vi.mock("@/features/open-pool/operations-summary", () => ({ getOpenPoolOperationsSummary: vi.fn().mockResolvedValue({ currentlyOpen: 0, pickRate: null }) }));
vi.mock("@/features/analytics/employee-report", () => ({ getEmployeeReport: vi.fn().mockResolvedValue([]) }));
vi.mock("@/features/analytics/media-report", () => ({ getMediaReport: vi.fn().mockResolvedValue({ rows: [] }) }));

import HomePage from "@/app/page";

describe("HomePage", () => {
  beforeEach(() => {
    requireUser.mockResolvedValue({ id: "rep-1", name: "영업 이영희", email: "rep@leadflow.kr", role: "SALES_REP" });
    prisma.lead.count.mockResolvedValue(0); prisma.lead.findMany.mockResolvedValue([]); prisma.consultationEvent.count.mockResolvedValue(0); prisma.contract.count.mockResolvedValue(0);
  });

  it("renders Korean application shell and uses the authenticated user role", async () => {
    render(await HomePage());

    expect(screen.getAllByText("대시보드").length).toBeGreaterThan(0);
    expect(screen.getByText("오늘의 영업 현황")).toBeDefined();
    expect(screen.getByText("신규 리드")).toBeDefined();
    expect(screen.getByText("유효 통화")).toBeDefined();
    expect(screen.getByText("견적 발송")).toBeDefined();
    expect(screen.getByText("완료 계약")).toBeDefined();
    expect(screen.getByText("오늘·내일 연락할 리드")).toBeDefined();
    expect(screen.getAllByText("영업 이영희")).toHaveLength(2);
    expect(screen.queryByText("관리자 설정")).toBeNull();
  });
});
