import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
import { MarketingSourceForm } from "@/components/admin/marketing-source-form";

describe("MarketingSourceForm", () => {
  it("registers a campaign master through the protected admin endpoint", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "source-1" }) }));
    render(<MarketingSourceForm />);
    fireEvent.change(screen.getByPlaceholderText("예: 네이버"), { target: { value: "카카오" } });
    fireEvent.change(screen.getByPlaceholderText("예: 2026 가을 검색"), { target: { value: "가을 견적" } });
    fireEvent.click(screen.getByRole("button", { name: "기준정보 등록" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/admin/marketing-sources", expect.objectContaining({ method: "POST" })));
    expect((await screen.findByRole("status")).textContent).toContain("기준정보를 등록했습니다");
    expect(refresh).toHaveBeenCalled();
  });

  it("edits an existing source master", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "source-1" }) }));
    render(<MarketingSourceForm sources={[{ id: "source-1", media: "네이버", campaign: "봄 검색" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "수정" }));
    expect((screen.getByLabelText("매체명") as HTMLInputElement).value).toBe("네이버");
    fireEvent.change(screen.getByLabelText("캠페인명"), { target: { value: "여름 검색" } });
    fireEvent.click(screen.getByRole("button", { name: "수정 저장" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/admin/marketing-sources/source-1", expect.objectContaining({ method: "PATCH" })));
    expect((await screen.findByRole("status")).textContent).toContain("기준정보를 수정했습니다");
  });

  it("deletes a source master only after confirmation", async () => {
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    render(<MarketingSourceForm sources={[{ id: "source-1", media: "네이버", campaign: "봄 검색" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/admin/marketing-sources/source-1", expect.objectContaining({ method: "DELETE" })));
    expect((await screen.findByRole("status")).textContent).toContain("기준정보를 삭제했습니다");
  });
});
