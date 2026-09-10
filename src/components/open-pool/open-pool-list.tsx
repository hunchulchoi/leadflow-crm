"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type OpenLeadPreview = { id: string; name: string; carModel: string; media: string; round: number; reason: string; registeredAt: string };

export function OpenPoolList({ leads }: { leads: OpenLeadPreview[] }) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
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
  return <div className="space-y-4">
    {error && <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
    {leads.length === 0 ? <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-700">현재 획득 가능한 오픈DB가 없습니다.</p> :
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {leads.map((lead) => <li key={lead.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <h2 className="font-semibold text-slate-900">{lead.name} · {lead.carModel}</h2>
            <p className="text-sm text-slate-700">{lead.media} · 오픈 {lead.round}회차 · {lead.reason}</p>
            <p className="text-xs tabular-nums text-slate-600">등록 {lead.registeredAt} · {lead.id}</p>
          </div>
          <button type="button" disabled={pending !== null} onClick={() => pick(lead.id)} className="min-h-11 shrink-0 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:cursor-wait disabled:opacity-60">
            {pending === lead.id ? "획득 중…" : "이 리드 획득"}
          </button>
        </li>)}
      </ul>}
  </div>;
}
