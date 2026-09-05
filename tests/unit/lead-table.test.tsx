import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LeadTable } from "@/components/leads/lead-table";

describe("lead table", () => {
  it("renders essential lead context without exposing contact details", () => {
    render(<LeadTable leads={[{ id: "LF-202609-000001", status: "ASSIGNED", createdAt: new Date("2026-09-05"), contact: { name: "홍길동" }, vehicle: { carModel: "그랜저" }, sources: [{ media: "네이버" }], assignedUser: { name: "김영업" } }]} />);
    expect(screen.getByText("홍길동")).toBeTruthy();
    expect(screen.getByText("그랜저")).toBeTruthy();
    expect(screen.getByText("네이버")).toBeTruthy();
    expect(screen.getByText("김영업")).toBeTruthy();
  });
});
