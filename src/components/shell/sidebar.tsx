import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Database,
  FileCheck,
  BarChart3,
  Settings,
  Shield,
  UserCheck,
} from "lucide-react";
import { LogoMark } from "./logo";
import { ROLE_LABELS } from "@/lib/tokens";

export interface ShellUser {
  id: string;
  name: string;
  email?: string;
  role: "ADMIN" | "SALES_REP";
}

export interface SidebarProps {
  user: ShellUser;
  currentPath?: string;
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { name: "대시보드", href: "/", icon: LayoutDashboard },
  { name: "리드 관리", href: "/leads", icon: Users },
  { name: "오늘의 상담", href: "/today", icon: CalendarCheck },
  { name: "오픈DB", href: "/open-pool", icon: Database },
  { name: "계약·출고", href: "/contracts", icon: FileCheck },
  { name: "통계", href: "/analytics", icon: BarChart3, adminOnly: true },
  { name: "관리자 설정", href: "/admin", icon: Settings, adminOnly: true },
  { name: "감사 로그", href: "/admin/audit", icon: Shield, adminOnly: true },
];

export function Sidebar({ user, currentPath = "", className = "" }: SidebarProps) {
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || user.role === "ADMIN");

  return (
    <aside
      className={`w-[280px] shrink-0 select-none flex-col justify-between border-r border-slate-200 bg-white ${className}`}
      aria-label="주 내비게이션"
    >
      <div>
        {/* Brand Header */}
        <div className="flex h-[72px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="rounded-xl bg-[#465fff] p-1.5 shadow-[0_4px_10px_rgba(70,95,255,0.2)]"><LogoMark size={26} /></div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              LeadFlow CRM
            </span>
            <span className="block text-xs leading-none text-slate-500">
              영업 파이프라인 관리
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-7 p-4">
          {([false, true] as const).map((adminOnly) => {
            const groupItems = visibleItems.filter((item) => Boolean(item.adminOnly) === adminOnly);
            if (!groupItems.length) return null;
            return <div key={String(adminOnly)}>
              <p className="mb-3 px-3 text-xs font-semibold tracking-[0.08em] text-slate-400">{adminOnly ? "분석 및 관리" : "업무"}</p>
              <div className="space-y-1">{groupItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentPath === item.href ||
              (item.href !== "/" && currentPath.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#eef2ff] font-semibold text-[#465fff]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`size-[18px] shrink-0 ${
                    isActive ? "text-[#465fff]" : "text-slate-400"
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
              })}</div>
            </div>;
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="m-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-xs font-medium text-[#465fff]">
            {user.role === "ADMIN" ? (
              <Shield className="size-4 text-[#465fff]" />
            ) : (
              <UserCheck className="w-4 h-4 text-slate-600" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium text-slate-900">
                {user.name}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  user.role === "ADMIN"
                    ? "border border-[#c7d2fe] bg-[#eef2ff] text-[#465fff]"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {ROLE_LABELS[user.role]}
              </span>
            </div>
            {user.email && (
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
