import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders Korean application shell and pipeline summary", () => {
    render(<HomePage />);

    expect(screen.getByText("파이프라인 요약")).toBeDefined();
    expect(screen.getByText("LeadFlow CRM에 오신 것을 환영합니다")).toBeDefined();
    expect(screen.getByText("신규 리드")).toBeDefined();
    expect(screen.getByText("유효 통화")).toBeDefined();
    expect(screen.getByText("견적 발송")).toBeDefined();
    expect(screen.getByText("계약 완료")).toBeDefined();
    expect(screen.getByText("합성 데이터 (Synthetic)")).toBeDefined();
  });
});
