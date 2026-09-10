"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { LogoMark } from "@/components/shell/logo";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      if (!response.ok) { setError("이메일 또는 비밀번호가 올바르지 않습니다."); return; }
      window.location.assign("/");
    } catch { setError("로그인 요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    finally { setLoading(false); }
  }

  return <main className="relative isolate flex min-h-screen items-center overflow-hidden bg-slate-100 px-4 py-10 sm:py-20 lg:bg-slate-950">
    <Image
      alt=""
      aria-hidden="true"
      className="absolute inset-0 -z-20 hidden h-full w-full object-cover lg:block"
      data-testid="login-success-visual"
      fill
      priority
      sizes="100vw"
      src="/images/login-success-businessman.avif"
    />
    <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-slate-950/45 lg:block" />
    <section className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:mx-0 lg:ml-auto lg:mr-[10vw] lg:border-white/70">
      <div className="flex items-center gap-3"><LogoMark size={44} /><div><h1 className="text-xl font-bold tracking-tight text-slate-900">LeadFlow CRM</h1><p className="mt-0.5 text-sm text-slate-600">영업 업무 시스템에 로그인합니다.</p></div></div>
      <form className="mt-8 space-y-5" onSubmit={submit}><div><label className="mb-1.5 block text-sm font-medium text-slate-800" htmlFor="email">이메일</label><input className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-[#465fff] focus:ring-2 focus:ring-[#e0e7ff]" id="email" name="email" type="email" autoComplete="email" required /></div><div><label className="mb-1.5 block text-sm font-medium text-slate-800" htmlFor="password">비밀번호</label><input className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-[#465fff] focus:ring-2 focus:ring-[#e0e7ff]" id="password" name="password" type="password" autoComplete="current-password" required /></div>{error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>}<button className="min-h-11 w-full rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:cursor-not-allowed disabled:bg-slate-400" type="submit" disabled={loading}>{loading ? "로그인 중…" : "로그인"}</button></form>
      <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">계정 생성 또는 비밀번호 재설정은 관리자에게 요청하세요.</p>
    </section>
  </main>;
}
