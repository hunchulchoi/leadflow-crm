"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function ContractForm({ leadId }: { leadId: string }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("IN_PROGRESS");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = data.get("contractDate")?.toString();
    const integer = (field: string) => {
      const value = data.get(field)?.toString();
      return value ? Number(value) : undefined;
    };
    busy.current = true; setPending(true); setMessage(""); setError("");
    try {
      const response = await fetch(`/api/leads/${encodeURIComponent(leadId)}/contracts`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, contractDate: date ? `${date}T00:00:00+09:00` : undefined, contractAmount: integer("contractAmount"), revenue: integer("revenue"), contributionMargin: integer("contributionMargin") }),
      });
      const body = await response.json();
      if (!response.ok) { setError(body.error ?? "계약을 저장하지 못했습니다."); return; }
      form.reset(); setStatus("IN_PROGRESS"); setMessage("계약을 저장했습니다."); router.refresh();
    } catch { setError("연결을 확인한 뒤 계약 이력에서 저장 여부를 확인해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }

  return <section className="rounded-xl border border-slate-200 bg-white p-5">
    <h2 className="text-base font-semibold text-slate-900">계약 등록</h2>
    <p className="mt-1 text-xs text-slate-600">계약 담당 실적은 실제 계약 담당자에게 귀속됩니다. 취소는 등록 후 계약 이력에서 사유를 입력해 처리합니다.</p>
    <form onSubmit={submit} className="mt-4 space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(12rem,.8fr)_minmax(16rem,1.2fr)]">
        <label className="text-sm font-medium text-slate-800">계약 상태
          <select aria-label="계약 상태" name="status" value={status} onChange={(event) => setStatus(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20">
            <option value="IN_PROGRESS">계약 진행</option><option value="COMPLETED">계약 완료</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-800">계약 완료일{status === "COMPLETED" && <span className="text-rose-800"> *</span>}
          <input aria-label="계약 완료일" required={status === "COMPLETED"} name="contractDate" type="date" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" />
        </label>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <label className="text-sm font-medium text-slate-800">계약 금액<input aria-label="계약 금액" name="contractAmount" inputMode="numeric" min="0" step="1" type="number" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" /></label>
        <label className="text-sm font-medium text-slate-800">매출<input aria-label="매출" name="revenue" inputMode="numeric" min="0" step="1" type="number" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" /></label>
        <label className="text-sm font-medium text-slate-800">기여이익<input aria-label="기여이익" name="contributionMargin" inputMode="numeric" min="0" step="1" type="number" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" /></label>
      </div>
      {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
      {message && <p role="status" className="text-sm text-[#3641c9]">{message}</p>}
      <button disabled={pending} className="h-10 rounded-md bg-[#0f5f6b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0c4e58] disabled:opacity-60">{pending ? "저장 중…" : "계약 저장"}</button>
    </form>
  </section>;
}
