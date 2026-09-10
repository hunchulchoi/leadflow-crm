import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ContractForm } from "@/components/contracts/contract-form";

const nav = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it("submits a completed contract with Korean-time completion date", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{"id":"contract"}', { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  render(<ContractForm leadId="LF-202609-000001" />);

  fireEvent.change(screen.getByLabelText("계약 상태"), { target: { value: "COMPLETED" } });
  fireEvent.change(screen.getByLabelText("계약 완료일"), { target: { value: "2026-09-08" } });
  fireEvent.change(screen.getByLabelText("계약 금액"), { target: { value: "12000000" } });
  fireEvent.click(screen.getByRole("button", { name: "계약 저장" }));

  expect((await screen.findByRole("status")).textContent).toContain("저장했습니다");
  expect(fetchMock).toHaveBeenCalledWith("/api/leads/LF-202609-000001/contracts", expect.objectContaining({
    method: "POST",
    body: JSON.stringify({ status: "COMPLETED", contractDate: "2026-09-08T00:00:00+09:00", contractAmount: 12000000, revenue: undefined, contributionMargin: undefined }),
  }));
});
