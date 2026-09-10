import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

const { requireUser } = vi.hoisted(() => ({ requireUser: vi.fn() }));
vi.mock("@/features/auth/require-user", () => ({ requireUser }));

import HomePage from "@/app/page";

describe("HomePage", () => {
  beforeEach(() => {
    requireUser.mockResolvedValue({ id: "rep-1", name: "영업 이영희", email: "rep@leadflow.kr", role: "SALES_REP" });
  });

  it("renders Korean application shell and uses the authenticated user role", async () => {
    render(await HomePage());

    expect(screen.getByText("파이프라인 요약")).toBeDefined();
    expect(screen.getByText("LeadFlow CRM에 오신 것을 환영합니다")).toBeDefined();
    expect(screen.getByText("신규 리드")).toBeDefined();
    expect(screen.getByText("유효 통화")).toBeDefined();
    expect(screen.getByText("견적 발송")).toBeDefined();
    expect(screen.getByText("계약 완료")).toBeDefined();
    expect(screen.getByText("합성 데이터 (Synthetic)")).toBeDefined();
    expect(screen.getAllByText("영업 이영희")).toHaveLength(2);
    expect(screen.queryByText("관리자 설정")).toBeNull();
  });
});
