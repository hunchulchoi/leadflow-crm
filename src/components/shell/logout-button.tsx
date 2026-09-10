"use client";

import { LogOut, LoaderCircle } from "lucide-react";
import { useState } from "react";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("logout_failed");
      window.location.assign("/login");
    } catch {
      setError("로그아웃하지 못했습니다. 다시 시도해 주세요.");
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={logout}
        disabled={loading}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-wait disabled:text-slate-400 sm:px-3"
        aria-describedby={error ? "logout-error" : undefined}
      >
        {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <LogOut className="size-4" aria-hidden="true" />}
        <span className="hidden sm:inline">{loading ? "로그아웃 중…" : "로그아웃"}</span>
        <span className="sr-only sm:hidden">{loading ? "로그아웃 중" : "로그아웃"}</span>
      </button>
      {error && <p id="logout-error" role="alert" className="absolute right-0 top-full z-40 mt-2 w-56 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-800">{error}</p>}
    </div>
  );
}
