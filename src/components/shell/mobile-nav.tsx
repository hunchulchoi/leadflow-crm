import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Database,
  FileCheck,
} from "lucide-react";
import type { ShellUser } from "./sidebar";

export interface MobileNavProps {
  user: ShellUser;
  currentPath?: string;
  className?: string;
}

interface MobileNavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { name: "대시보드", href: "/dashboard", icon: LayoutDashboard },
  { name: "리드", href: "/leads", icon: Users },
  { name: "오늘의 상담", href: "/today", icon: CalendarCheck },
  { name: "오픈DB", href: "/open-pool", icon: Database },
  { name: "계약", href: "/contracts", icon: FileCheck },
];

export function MobileNav({ currentPath = "", className = "" }: MobileNavProps) {
  return (
    <nav
      aria-label="모바일 하단 내비게이션"
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 md:hidden pb-safe ${className}`}
    >
      <div className="flex items-center justify-around h-16 px-1">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentPath === item.href ||
            (item.href !== "/" && currentPath.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-h-[48px] min-w-[48px] px-2 py-1 rounded-md transition-colors ${
                isActive
                  ? "text-blue-600 font-semibold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`w-5 h-5 mb-1 ${
                  isActive ? "text-blue-600" : "text-slate-400"
                }`}
              />
              <span className="text-[11px] leading-tight tracking-tight">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
