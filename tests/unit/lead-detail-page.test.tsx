import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import LeadDetailPage from "@/app/leads/[leadId]/page";
import * as auth from "@/features/auth/require-user";
import * as queries from "@/features/leads/queries";

vi.mock("@/features/auth/require-user", () => ({
  requireUser: vi.fn(),
}));

vi.mock("@/features/leads/queries", () => ({
  getLeadWorkspace: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    user: { findMany: vi.fn().mockResolvedValue([]) },
  },
}));

vi.mock("@/components/shell/app-shell", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/leads/consultation-form", () => ({
  ConsultationForm: () => <div>상담 폼</div>,
}));

vi.mock("@/components/contracts/contract-form", () => ({
  ContractForm: () => <div>계약 폼</div>,
}));

vi.mock("@/components/leads/reassign-form", () => ({
  ReassignForm: () => <div>재배정 폼</div>,
}));

describe("LeadDetailPage", () => {
  it("renders contact, email, campaign, and creative successfully for demo lead", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 1).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 2).toString("base64");

    vi.mocked(auth.requireUser).mockResolvedValue({
      id: "usr_admin",
      name: "관리자",
      email: "admin@leadflow.kr",
      role: "ADMIN",
      isActive: true,
      sessionVersion: 1,
    });

    vi.mocked(queries.getLeadWorkspace).mockResolvedValue({
      id: "LF-DEMO-202609-080",
      status: "QUOTE_SENT",
      version: 1,
      assignedUserId: "usr_rep3",
      openPoolRound: 0,
      nextActionAt: null,
      createdAt: new Date("2026-09-09T07:17:00.000Z"),
      updatedAt: new Date("2026-09-10T19:17:00.000Z"),
      createdById: null,
      updatedById: null,
      contact: {
        name: "하은우",
        encryptedPhone: "enc_v1:aes256gcm:demo_01091000079",
        encryptedEmail: "enc_v1:aes256gcm:eunwoo@example.com",
      },
      vehicle: {
        id: "veh_1",
        leadId: "LF-DEMO-202609-080",
        carModel: "GV70",
        carModelSearch: "gv70",
        carModelChoseong: "gv70",
        trim: "2.5T AWD",
        rentalType: "장기렌트",
        preferredTerm: 48,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdById: null,
        updatedById: null,
      },
      sources: [
        {
          id: "src_1",
          leadId: "LF-DEMO-202609-080",
          media: "네이버",
          campaign: "2026-가을-그랜저특가",
          creative: "파워링크_검색A",
          externalId: "demo_1",
          isFirstTouch: true,
          rawPayload: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          createdById: null,
          updatedById: null,
        },
      ],
      assignedUser: { name: "정영업" },
      assignments: [],
      consultationEvents: [],
      openPoolEvents: [],
      contracts: [],
    } as never);

    const Page = await LeadDetailPage({ params: Promise.resolve({ leadId: "LF-DEMO-202609-080" }) });
    render(Page);

    expect(screen.getByText("하은우")).toBeDefined();
    expect(screen.getByText("010-9100-0079")).toBeDefined();
    expect(screen.getByText("eunwoo@example.com")).toBeDefined();
    expect(screen.getByText("2026-가을-그랜저특가")).toBeDefined();
    expect(screen.getByText("파워링크_검색A")).toBeDefined();
  });
});
