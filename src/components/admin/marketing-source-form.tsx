"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Source = { id: string; media: string; campaign: string };

export function MarketingSourceForm({ sources = [] }: { sources?: Source[] }) {
  const router = useRouter();
  const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const [editing, setEditing] = useState<Source | null>(null);
  async function request(url: string, method: "POST" | "PATCH" | "DELETE", body?: object) {
    const response = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    if (!response.ok) { const result = await response.json(); throw new Error(result.error); }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage(""); setError(""); const form = event.currentTarget; const data = new FormData(form); const value = { media: String(data.get("media") ?? ""), campaign: String(data.get("campaign") ?? "") };
    const wasEditing = Boolean(editing);
    try { await request(editing ? `/api/admin/marketing-sources/${editing.id}` : "/api/admin/marketing-sources", editing ? "PATCH" : "POST", value); form.reset(); setEditing(null); setMessage(wasEditing ? "기준정보를 수정했습니다." : "매체·캠페인 기준정보를 등록했습니다."); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "저장하지 못했습니다."); }
  }
  async function remove(source: Source) {
    if (!window.confirm(`${source.media} · ${source.campaign} 기준정보를 삭제할까요? 기존 리드와 광고비 이력은 삭제되지 않습니다.`)) return;
    setMessage(""); setError("");
    try { await request(`/api/admin/marketing-sources/${source.id}`, "DELETE"); if (editing?.id === source.id) setEditing(null); setMessage("기준정보를 삭제했습니다."); router.refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "삭제하지 못했습니다."); }
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-baseline justify-between gap-2"><div><h2 className="text-xl font-bold text-slate-900">매체·캠페인 기준정보</h2><p className="mt-1 text-sm text-slate-600">광고비 등록에서 사용할 매체와 캠페인을 등록하고 관리합니다.</p></div><p className="text-xs tabular-nums text-slate-600">등록됨 {sources.length}건</p></div><form onSubmit={submit} className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto_auto]"><input required name="media" maxLength={80} defaultValue={editing?.media ?? ""} key={`media-${editing?.id ?? "new"}`} placeholder="예: 네이버" aria-label="매체명" className="min-h-10 rounded border border-slate-300 px-3 text-sm" /><input required name="campaign" maxLength={160} defaultValue={editing?.campaign ?? ""} key={`campaign-${editing?.id ?? "new"}`} placeholder="예: 2026 가을 검색" aria-label="캠페인명" className="min-h-10 rounded border border-slate-300 px-3 text-sm" /><button className="min-h-10 rounded bg-[#465fff] px-4 text-sm font-semibold text-white">{editing ? "수정 저장" : "기준정보 등록"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setError(""); }} className="min-h-10 rounded border border-slate-300 px-4 text-sm font-semibold text-slate-800">취소</button>}</form>{error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}{message && <p role="status" className="mt-2 text-sm text-[#3641c9]">{message}</p>}<div className="mt-5 overflow-x-auto border-t border-slate-200 pt-3"><table className="min-w-full text-left text-sm"><thead className="bg-slate-100 text-xs font-semibold text-slate-600"><tr><th className="px-3 py-2">매체</th><th className="px-3 py-2">캠페인</th><th className="px-3 py-2 text-right">관리</th></tr></thead><tbody>{sources.map((source) => <tr key={source.id} className="border-b border-slate-100"><td className="px-3 py-2.5 font-medium text-slate-900">{source.media}</td><td className="px-3 py-2.5 text-slate-700">{source.campaign}</td><td className="whitespace-nowrap px-3 py-2.5 text-right"><button type="button" onClick={() => { setEditing(source); setError(""); }} className="min-h-9 px-2 text-sm font-semibold text-[#3641c9] hover:underline">수정</button><button type="button" onClick={() => remove(source)} className="ml-2 min-h-9 px-2 text-sm font-semibold text-rose-700 hover:underline">삭제</button></td></tr>)}{!sources.length && <tr><td colSpan={3} className="px-3 py-5 text-center text-sm text-slate-600">등록된 매체·캠페인 기준정보가 없습니다.</td></tr>}</tbody></table></div></section>;
}
