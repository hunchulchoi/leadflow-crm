import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Sidebar } from "@/components/shell/sidebar";
import { MobileNav } from "@/components/shell/mobile-nav";

describe("Application Shell Components", () => {
  const adminUser = {
    id: "user-1",
    name: "관리자 김철수",
    email: "admin@leadflow.kr",
    role: "ADMIN" as const,
  };

  const salesUser = {
    id: "user-2",
    name: "영업 이영희",
    email: "rep@leadflow.kr",
    role: "SALES_REP" as const,
  };

  describe("Sidebar", () => {
    it("renders all navigation items for ADMIN including analytics and admin settings", () => {
      render(<Sidebar user={adminUser} currentPath="/dashboard" />);

      expect(screen.getByText("LeadFlow CRM")).toBeDefined();
      expect(screen.getByText("대시보드")).toBeDefined();
      expect(screen.getByText("리드 관리")).toBeDefined();
      expect(screen.getByText("오늘의 상담")).toBeDefined();
      expect(screen.getByText("오픈DB")).toBeDefined();
      expect(screen.getByText("계약·출고")).toBeDefined();
      expect(screen.getByText("통계")).toBeDefined();
      expect(screen.getByText("관리자 설정")).toBeDefined();
      expect(screen.getByText("관리자")).toBeDefined();
      expect(screen.getByText("관리자 김철수")).toBeDefined();
    });

    it("hides analytics and admin settings for SALES_REP", () => {
      render(<Sidebar user={salesUser} currentPath="/leads" />);

      expect(screen.getByText("대시보드")).toBeDefined();
      expect(screen.getByText("리드 관리")).toBeDefined();
      expect(screen.getByText("오늘의 상담")).toBeDefined();
      expect(screen.getByText("오픈DB")).toBeDefined();
      expect(screen.getByText("계약·출고")).toBeDefined();
      expect(screen.queryByText("통계")).toBeNull();
      expect(screen.queryByText("관리자 설정")).toBeNull();
      expect(screen.getByText("영업사원")).toBeDefined();
      expect(screen.getByText("영업 이영희")).toBeDefined();
    });
  });

  describe("MobileNav", () => {
    it("renders key mobile navigation items for SALES_REP", () => {
      render(<MobileNav user={salesUser} currentPath="/today" />);

      expect(screen.getByText("오늘의 상담")).toBeDefined();
      expect(screen.getByText("리드")).toBeDefined();
      expect(screen.getByText("오픈DB")).toBeDefined();
    });
  });

  describe("AppShell", () => {
    it("renders shell layout with children and user context", () => {
      render(
        <AppShell user={adminUser}>
          <div data-testid="test-content">콘텐츠 영역 테스트</div>
        </AppShell>
      );

      expect(screen.getByTestId("test-content")).toBeDefined();
      expect(screen.getByText("콘텐츠 영역 테스트")).toBeDefined();
    });
  });
});
