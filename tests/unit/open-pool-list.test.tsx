import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenPoolList } from "@/components/open-pool/open-pool-list";

const navigation = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => navigation }));
const leads = [{ id: "lead-one", name: "홍**", carModel: "그랜저", media: "네이버", round: 2, reason: "부재", registeredAt: "2026-09-01" }];
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe("open pool work list", () => {
  it("opens the acquired lead after a successful Pick", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "PICKED" }), { status: 200 })));
    render(<OpenPoolList leads={leads} />);
    fireEvent.click(screen.getByRole("button", { name: /획득/ }));
    await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/leads/lead-one"));
  });
  it("explains a daily quota error without navigating", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: "LIMIT_REACHED" }), { status: 429 })));
    render(<OpenPoolList leads={leads} />);
    fireEvent.click(screen.getByRole("button", { name: /획득/ }));
    expect((await screen.findByRole("alert")).textContent).toContain("일일 획득 한도");
    expect(navigation.push).not.toHaveBeenCalled();
  });
  it("explains a competing claim and refreshes the list", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 409 })));
    render(<OpenPoolList leads={leads} />);
    fireEvent.click(screen.getByRole("button", { name: /획득/ }));
    expect((await screen.findByRole("alert")).textContent).toContain("이미 획득");
    expect(navigation.refresh).toHaveBeenCalled();
  });
});
