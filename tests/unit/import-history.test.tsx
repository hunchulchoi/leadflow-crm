import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ImportHistory } from "@/components/admin/import-history";

describe("ImportHistory", () => {
  it("does not describe a completed upload without a result as processing", () => {
    render(<ImportHistory jobs={[{ id: "completed", fileName: "ad-spend.csv", status: "COMPLETED", result: null, errorSummary: null, createdAt: new Date("2026-09-10T00:00:00Z") }]} />);
    expect(screen.getByText("완료")).toBeTruthy();
    expect(screen.getByText("완료 · 결과 집계 없음")).toBeTruthy();
    expect(screen.queryByText("처리 중")).toBeNull();
  });

  it("shows import counts and failed error details", () => {
    render(<ImportHistory jobs={[{ id: "counts", fileName: "leads.csv", status: "COMPLETED", result: { importedCount: 8, errorCount: 1 }, errorSummary: null, createdAt: new Date() }, { id: "failed", fileName: "bad.csv", status: "FAILED", result: null, errorSummary: "파일을 읽지 못했습니다.", createdAt: new Date() }]} />);
    expect(screen.getByText("8건 등록 · 1건 오류")).toBeTruthy();
    expect(screen.getByText("실패")).toBeTruthy();
    expect(screen.getByText("파일을 읽지 못했습니다.")).toBeTruthy();
  });
});
