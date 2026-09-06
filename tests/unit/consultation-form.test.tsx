import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ConsultationForm } from "@/components/leads/consultation-form";
const nav = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("saves a consultation and reports success", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"id":"event"}', { status: 201 })));
  render(<ConsultationForm leadId="test" version={1} />);
  fireEvent.click(screen.getByRole("button", { name: "상담 저장" }));
  expect((await screen.findByRole("status")).textContent).toContain("저장했습니다");
  expect(nav.refresh).toHaveBeenCalled();
});
it("keeps the memo and shows a conflict instead of reporting success", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"error":"다른 작업으로 변경되었습니다."}', { status: 409 })));
  render(<ConsultationForm leadId="test" version={1} />);
  fireEvent.change(screen.getByLabelText("상담 메모"), { target: { value: "보존할 메모" } });
  fireEvent.click(screen.getByRole("button", { name: "상담 저장" }));
  expect((await screen.findByRole("alert")).textContent).toContain("변경");
  expect((screen.getByLabelText("상담 메모") as HTMLTextAreaElement).value).toBe("보존할 메모");
});
