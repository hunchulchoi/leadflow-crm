import React from "react";
import { Sidebar, type ShellUser } from "./sidebar";
import { MobileNav } from "./mobile-nav";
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
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-900 antialiased">
      {/* Desktop Sidebar (hidden on mobile) */}
      <Sidebar
        user={user}
        currentPath={currentPath}
        className="hidden md:flex h-screen sticky top-0"
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Responsive Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          {/* Mobile brand / Desktop title */}
          <div className="flex items-center gap-3">
            <div className="md:hidden flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
                LF
              </div>
              <span className="font-bold text-slate-900 tracking-tight text-sm">
                LeadFlow
              </span>
            </div>

            {headerTitle && (
              <h1 className="text-base md:text-lg font-semibold text-slate-900 tracking-tight">
                {headerTitle}
              </h1>
            )}
          </div>

          {/* Right side actions & user status */}
          <div className="flex items-center gap-3">
            {headerAction && <div>{headerAction}</div>}

            <div className="flex items-center gap-2 pl-2 border-l border-slate-100 text-xs">
              <span className="text-slate-600 hidden sm:inline">{user.name}</span>
              <span
                className={`px-2 py-0.5 rounded-full font-medium ${
                  user.role === "ADMIN"
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        </header>

        {/* Content Body (with padding for mobile bottom bar) */}
        <main className="flex-1 p-4 md:p-8 pb-20 md:pb-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav user={user} currentPath={currentPath} />
    </div>
  );
}
