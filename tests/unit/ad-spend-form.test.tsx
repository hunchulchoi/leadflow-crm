import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
import { AdSpendForm } from "@/components/admin/ad-spend-form";

describe("AdSpendForm", () => {
  const dummySpends = [
    { id: "spend-1", yearMonth: "2026-09", media: "네이버", campaign: "검색광고A", amount: 500000, notes: "테스트" },
  ];

  it("renders ad spend list with formatted amounts", () => {
    render(<AdSpendForm mediaOptions={["네이버"]} campaignOptions={["네이버\u0000검색광고A"]} spends={dummySpends} />);
    expect(screen.getByText("2026-09")).toBeDefined();
    expect(screen.getAllByText("네이버").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("검색광고A")).toBeDefined();
    expect(screen.getByText("500,000원")).toBeDefined();
  });

  it("deletes an ad spend item upon confirmation", async () => {
    vi.stubGlobal("confirm", vi.fn().mockReturnValue(true));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));

    render(<AdSpendForm mediaOptions={["네이버"]} campaignOptions={["네이버\u0000검색광고A"]} spends={dummySpends} />);
    fireEvent.click(screen.getByRole("button", { name: "삭제" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/admin/ad-spend/spend-1", expect.objectContaining({ method: "DELETE" })));
    expect((await screen.findByRole("status")).textContent).toContain("광고비를 삭제했습니다");
    expect(refresh).toHaveBeenCalled();
  });
});
