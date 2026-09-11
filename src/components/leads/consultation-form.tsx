"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function ConsultationForm({ leadId, version }: { leadId: string; version: number }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    busy.current = true; setPending(true); setMessage(""); setError("");
    try {
      const scheduled = data.get("nextActionAt")?.toString();
      const response = await fetch(`/api/leads/${encodeURIComponent(leadId)}/consultations`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: data.get("type"), memo: data.get("memo"), expectedVersion: version, nextActionAt: scheduled ? `${scheduled}:00+09:00` : undefined }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error ?? "저장하지 못했습니다.");
        if (response.status === 409) router.refresh();
        return;
      }
      form.reset(); setMessage("상담을 저장했습니다."); router.refresh();
    } catch { setError("연결을 확인해 주세요. 재시도 전 이력에서 저장 여부를 확인해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5">
    <h2 className="text-base font-semibold text-slate-900">상담 기록</h2>
    <form onSubmit={submit} className="mt-4 space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(12rem,.8fr)_minmax(16rem,1.2fr)]">
        <label className="text-sm font-medium text-slate-800">상담 결과
          <select name="type" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20">
            <option value="CALL_ATTEMPT">전화 시도</option><option value="CALL_SUCCESS">통화 성공</option>
            <option value="ABSENCE_1">1차 부재</option><option value="ABSENCE_2">2차 부재</option><option value="ABSENCE_3">3차 부재</option>
            <option value="CALLBACK_SCHEDULED">재통화 예약</option><option value="QUOTE_SENT">견적 발송</option>
            <option value="IN_CONSULTATION">상담 중</option><option value="NO_INTEREST">진행 의사 없음</option><option value="MEMO">메모</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-800">다음 연락 시간 (한국시간)
          <input name="nextActionAt" type="datetime-local" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-800">상담 메모
        <textarea name="memo" maxLength={4000} rows={3} className="mt-2 w-full rounded-md border border-slate-300 bg-white p-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" />
      </label>
      {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
      {message && <p role="status" className="text-sm text-[#3641c9]">{message}</p>}
      <button disabled={pending} className="h-10 rounded-md bg-[#0f5f6b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0c4e58] disabled:opacity-60">{pending ? "저장 중…" : "상담 저장"}</button>
    </form>
  </section>;
}
