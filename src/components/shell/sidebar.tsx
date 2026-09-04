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
  { name: "대시보드", href: "/dashboard", icon: LayoutDashboard },
  { name: "리드 관리", href: "/leads", icon: Users },
  { name: "오늘의 상담", href: "/today", icon: CalendarCheck },
  { name: "오픈DB", href: "/open-pool", icon: Database },
  { name: "계약·출고", href: "/contracts", icon: FileCheck },
  { name: "통계", href: "/analytics", icon: BarChart3, adminOnly: true },
  { name: "관리자 설정", href: "/admin", icon: Settings, adminOnly: true },
];

export function Sidebar({ user, currentPath = "", className = "" }: SidebarProps) {
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || user.role === "ADMIN");

  return (
    <aside
      className={`w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 select-none ${className}`}
      aria-label="주 내비게이션"
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 px-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            LF
          </div>
          <div>
            <span className="font-bold text-slate-900 tracking-tight text-base block">
              LeadFlow CRM
            </span>
            <span className="text-xs text-slate-500 block leading-none">
              영업 파이프라인 관리
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentPath === item.href ||
              (item.href !== "/" && currentPath.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium text-xs shrink-0">
            {user.role === "ADMIN" ? (
              <Shield className="w-4 h-4 text-blue-600" />
            ) : (
              <UserCheck className="w-4 h-4 text-slate-600" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-slate-900 truncate">
                {user.name}
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                  user.role === "ADMIN"
                    ? "bg-blue-100 text-blue-700 border border-blue-200"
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
