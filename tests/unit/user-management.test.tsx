import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { UserManagement } from "@/components/admin/user-management";

const users = [
  { id: "1", name: "김영업", email: "sales@example.com", role: "SALES_REP" as const, isActive: true, isWorking: true },
  { id: "2", name: "이관리", email: "admin@example.com", role: "ADMIN" as const, isActive: false, isWorking: false },
];

describe("user management filters", () => {
  it("filters users by name/email, role, and account status", () => {
    render(<UserManagement users={users} />);
    expect(screen.getByText("전체 2명 중 2명 표시")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("사용자 검색"), { target: { value: "admin@" } });
    expect(screen.getByText("전체 2명 중 1명 표시")).toBeTruthy();
    expect(screen.queryByText("김영업")).toBeNull();
    fireEvent.change(screen.getByLabelText("역할 필터"), { target: { value: "SALES_REP" } });
    expect(screen.getByText("조건에 맞는 사용자가 없습니다. 검색어나 필터를 초기화해 보세요.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("사용자 검색"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("계정 상태 필터"), { target: { value: "ACTIVE" } });
    expect(screen.getByText("김영업")).toBeTruthy();
  });
});
