"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownUp, Search } from "lucide-react";

export type OpenLeadPreview = { id: string; name: string; carModel: string; media: string; round: number; reason: string; openType?: string; openedAt?: string; registeredAt: string };

function elapsed(openedAt: string | undefined) {
  if (!openedAt || Number.isNaN(new Date(openedAt).getTime())) return "시간 확인 중";
  const hours = Math.max(0, Math.floor((Date.now() - new Date(openedAt).getTime()) / 3_600_000));
  return hours < 24 ? `${hours}시간` : `${Math.floor(hours / 24)}일 ${hours % 24}시간`;
}

export function OpenPoolList({ leads, canPick = true }: { leads: OpenLeadPreview[]; canPick?: boolean }) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"latest" | "waiting">("waiting");
  const visibleLeads = useMemo(() => leads.filter((lead) => `${lead.carModel} ${lead.media} ${lead.openType ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())).sort((left, right) => {
    const leftTime = new Date(left.openedAt ?? left.registeredAt).getTime();
    const rightTime = new Date(right.openedAt ?? right.registeredAt).getTime();
    return sort === "latest" ? rightTime - leftTime : leftTime - rightTime;
  }), [leads, query, sort]);
  async function pick(id: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(id);
    setError("");
    try {
      const response = await fetch(`/api/open-pool/${encodeURIComponent(id)}/pick`, { method: "POST" });
      if (response.ok) { router.push(`/leads/${encodeURIComponent(id)}`); router.refresh(); return; }
      if (response.status === 401) { router.push("/login"); return; }
      if (response.status === 429) setError("일일 획득 한도에 도달했습니다. 내일 다시 이용해 주세요.");
      else if (response.status === 409 || response.status === 404) { setError("이미 획득되었거나 더 이상 이용할 수 없는 리드입니다."); router.refresh(); }
      else setError("획득 요청을 처리하지 못했습니다. 새로고침 후 다시 시도해 주세요.");
    } catch { setError("연결을 확인해 주세요. 처리 여부는 내 리드 목록에서 확인할 수 있습니다."); }
    finally { inFlight.current = false; setPending(null); }
  }
  return <div className="space-y-3">
    {error && <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
    <div className="flex flex-wrap gap-2 rounded-lg border border-slate-200 bg-white p-3"><label className="relative min-w-52 flex-1"><span className="sr-only">차량·매체 필터</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-10 w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#465fff] focus:outline-none focus:ring-2 focus:ring-[#465fff]/20" placeholder="차량·매체·공개 방식 필터" /></label><label className="relative"><span className="sr-only">정렬</span><ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><select value={sort} onChange={(event) => setSort(event.target.value as "latest" | "waiting")} className="min-h-10 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#465fff] focus:outline-none focus:ring-2 focus:ring-[#465fff]/20"><option value="waiting">대기 시간 긴 순</option><option value="latest">최신 공개 순</option></select></label></div>
    {visibleLeads.length === 0 ? <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-700">조건에 맞는 획득 가능 오픈DB가 없습니다.</p> : <div className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-sm"><caption className="sr-only">오픈DB 운영 목록</caption><thead className="sticky top-0 z-10 bg-slate-100 text-xs text-slate-700"><tr>{["고객", "문의 차량", "최초 유입", "공개 상태", "경과 시간", "획득 가능", ""].map((label) => <th key={label || "action"} scope="col" className="px-4 py-2.5 font-semibold">{label}</th>)}</tr></thead><tbody>{visibleLeads.map((lead) => <tr key={lead.id} className="border-t border-slate-200 even:bg-slate-50/70 hover:bg-[#eef2ff]"><td className="px-4 py-2.5"><p className="font-semibold text-slate-900">{lead.name}</p><p className="mt-0.5 text-xs tabular-nums text-slate-600">{lead.id}</p></td><td className="px-4 py-2.5 font-medium text-slate-900">{lead.carModel}</td><td className="px-4 py-2.5 text-slate-700">{lead.media}</td><td className="px-4 py-2.5"><p className="font-medium text-slate-900">{lead.openType ?? "오픈 전환"} · {lead.round}회차</p><p className="mt-0.5 text-xs text-slate-600">{lead.reason}</p></td><td className="px-4 py-2.5 tabular-nums text-slate-700">{elapsed(lead.openedAt)}</td><td className="px-4 py-2.5"><span className={canPick ? "rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-900" : "rounded bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-900"}>{canPick ? "가능" : "한도 도달"}</span></td><td className="px-4 py-2.5 text-right"><button type="button" disabled={pending !== null || !canPick} onClick={() => pick(lead.id)} className="min-h-10 rounded-md bg-[#465fff] px-3 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:cursor-not-allowed disabled:opacity-60">{pending === lead.id ? "획득 중…" : "획득"}</button></td></tr>)}</tbody></table></div></div>}
  </div>;
}
