import React from "react";
import { Bell, CircleHelp, ChevronDown } from "lucide-react";
import { Sidebar, type ShellUser } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { LogoMark } from "./logo";
import { LogoutButton } from "./logout-button";
import { ROLE_LABELS } from "@/lib/tokens";

export interface AppShellProps {
  user: ShellUser;
  children: React.ReactNode;
  currentPath?: string;
  headerTitle?: string;
  headerAction?: React.ReactNode;
}

export function AppShell({
  user,
  children,
  currentPath = "",
  headerTitle,
  headerAction,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#f9fafb] text-slate-900 antialiased md:flex">
      {/* Desktop Sidebar (hidden on mobile) */}
      <Sidebar
        user={user}
        currentPath={currentPath}
        className="hidden md:flex h-screen sticky top-0"
      />

      {/* Main Layout Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Responsive Header Bar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-4 md:px-8">
          {/* Mobile brand / Desktop title */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="md:hidden flex items-center gap-2">
              <LogoMark size={28} />
              <span className="text-sm font-bold tracking-tight text-slate-900">
                LeadFlow
              </span>
            </div>

            {headerTitle && (
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 md:text-xl">
                {headerTitle}
              </h1>
            )}
          </div>

          {/* Right side actions & user status */}
          <div className="flex items-center gap-2 sm:gap-3">
            {headerAction && <div>{headerAction}</div>}

            <div className="hidden items-center gap-1 border-l border-slate-200 pl-3 sm:flex">
              <span className="sr-only">도움말</span>
              <CircleHelp className="size-5 text-slate-500" aria-hidden="true" />
              <span className="sr-only">알림</span>
              <Bell className="size-5 text-slate-500" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 text-xs sm:pl-3">
              <div className="hidden text-right sm:block">
                <span className="block text-sm font-medium text-slate-800">{user.name}</span>
                <span className="block text-xs text-slate-500">{ROLE_LABELS[user.role]}</span>
              </div>
              <div className="flex size-9 items-center justify-center rounded-full bg-[#eef2ff] text-xs font-bold text-[#465fff]" aria-hidden="true">
                {user.name.slice(0, 1)}
              </div>
              <span
                className={`hidden rounded-full px-2 py-0.5 font-medium sm:inline ${
                  user.role === "ADMIN"
                    ? "border border-[#c7d2fe] bg-[#eef2ff] text-[#465fff]"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {ROLE_LABELS[user.role]}
              </span>
              <ChevronDown className="hidden size-4 text-slate-400 sm:block" aria-hidden="true" />
              <LogoutButton />
            </div>
          </div>
        </header>

        {/* Content Body (with padding for mobile bottom bar) */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 overflow-y-auto p-4 pb-20 md:p-8 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav user={user} currentPath={currentPath} />
    </div>
  );
}
