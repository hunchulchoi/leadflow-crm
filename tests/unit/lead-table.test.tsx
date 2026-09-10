import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LeadGrid } from "@/components/leads/lead-grid";

const initialPage = {
  items: [
    { id: "LF-202609-000001", status: "ASSIGNED", createdAt: new Date("2026-09-05"), contact: { name: "홍길동" }, vehicle: { carModel: "그랜저" }, sources: [{ media: "네이버" }], assignedUser: { name: "김영업" } },
    { id: "LF-202609-000002", status: "OPEN_POOL", createdAt: new Date("2026-09-06"), contact: { name: "김고객" }, vehicle: { carModel: "쏘나타" }, sources: [{ media: "카카오" }], assignedUser: null },
  ], total: 2, page: 0, pageSize: 25,
};

afterEach(() => vi.restoreAllMocks());

describe("lead grid", () => {
  it("renders essential lead context without exposing contact details", () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(initialPage))));
    render(<LeadGrid initialPage={initialPage} />);
    expect(screen.getAllByText("홍길동")).toHaveLength(1);
    expect(screen.getAllByText("그랜저")).toHaveLength(1);
    expect(screen.getAllByText("네이버")).toHaveLength(1);
    expect(screen.getAllByText("김영업")).toHaveLength(1);
  });

  it("sends search and status filters to the server-side TanStack grid", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...initialPage, items: [] })));
    vi.stubGlobal("fetch", fetchMock);
    render(<LeadGrid initialPage={initialPage} />);
    fireEvent.change(screen.getByLabelText("리드 검색"), { target: { value: "쏘나타" } });
    fireEvent.change(screen.getByLabelText("상태 필터"), { target: { value: "ASSIGNED" } });
    fireEvent.change(screen.getByLabelText("문의 차량 필터"), { target: { value: "그랜저" } });
    fireEvent.change(screen.getByLabelText("최초 유입 필터"), { target: { value: "네이버" } });
    fireEvent.change(screen.getByLabelText("현재 담당 필터"), { target: { value: "김영업" } });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("q=%EC%8F%98%EB%82%98%ED%83%80");
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("status=ASSIGNED");
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("vehicle=%EA%B7%B8%EB%9E%9C%EC%A0%80");
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("media=%EB%84%A4%EC%9D%B4%EB%B2%84");
    expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain("assignee=%EA%B9%80%EC%98%81%EC%97%85");
    await waitFor(() => expect(screen.getByText("조건에 맞는 리드가 없습니다.")).toBeTruthy());
  });
});
