import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DeliveryForm } from "@/components/contracts/delivery-form";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it("shows completion after saving the selected delivery date", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"id":"delivery"}', { status: 200 })));
  render(<DeliveryForm contractId="contract" />);
  fireEvent.change(screen.getByLabelText("출고 완료일"), { target: { value: "2026-09-06" } });
  fireEvent.click(screen.getByRole("button", { name: "출고 완료 처리" }));
  expect((await screen.findByRole("status")).textContent).toContain("저장");
});
