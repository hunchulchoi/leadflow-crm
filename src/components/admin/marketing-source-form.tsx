"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function MarketingSourceForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setError("");
    const form = event.currentTarget; const data = new FormData(form);
    try {
      const response = await fetch("/api/admin/marketing-sources", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ media: data.get("media"), campaign: data.get("campaign") }) });
      const body = await response.json(); if (!response.ok) throw new Error(body.error);
      form.reset(); setMessage("매체·캠페인 기준정보를 등록했습니다."); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "등록하지 못했습니다."); }
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="text-xl font-bold text-slate-900">매체·캠페인 기준정보</h2><p className="mt-1 text-sm text-slate-600">광고비 등록에서 사용할 매체와 캠페인을 미리 등록합니다.</p><form onSubmit={submit} className="mt-4 flex flex-wrap gap-2"><input required name="media" maxLength={80} placeholder="예: 네이버" className="min-h-10 rounded border border-slate-300 px-3 text-sm" /><input required name="campaign" maxLength={160} placeholder="예: 2026 가을 검색" className="min-h-10 rounded border border-slate-300 px-3 text-sm" /><button className="min-h-10 rounded bg-[#465fff] px-4 text-sm font-semibold text-white">기준정보 등록</button></form>{error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}{message && <p role="status" className="mt-2 text-sm text-[#3641c9]">{message}</p>}</section>;
}
