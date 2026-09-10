"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function ContractActionForm({ contractId, status }: { contractId: string; status: "IN_PROGRESS" | "COMPLETED" }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const action = data.get("action")?.toString();
    const date = data.get("contractDate")?.toString();
    busy.current = true; setPending(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/contracts/${encodeURIComponent(contractId)}`, {
        method: "PATCH", headers: { "content-type": "application/json" },
        body: JSON.stringify(action === "CANCEL" ? { action, reason: data.get("reason") } : { action, contractDate: `${date}T00:00:00+09:00`, revenue: data.get("revenue") ? Number(data.get("revenue")) : undefined, contributionMargin: data.get("contributionMargin") ? Number(data.get("contributionMargin")) : undefined }),
      });
      const body = await response.json();
      if (!response.ok) { setError(body.error ?? "계약 상태를 변경하지 못했습니다."); return; }
      form.reset(); setMessage(action === "CANCEL" ? "계약을 취소했습니다." : "계약을 완료했습니다."); router.refresh();
    } catch { setError("연결을 확인한 뒤 계약 이력에서 상태를 다시 확인해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }
  return <form onSubmit={submit} className="w-full space-y-3 sm:max-w-sm">
    {status === "IN_PROGRESS" && <><input type="hidden" name="action" value="COMPLETE" /><label className="block text-sm text-slate-800">계약 완료일<input required name="contractDate" type="date" className="mt-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label><div className="grid grid-cols-2 gap-3"><label className="text-xs text-slate-800">매출<input name="revenue" inputMode="numeric" min="0" step="1" type="number" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label><label className="text-xs text-slate-800">기여이익<input name="contributionMargin" inputMode="numeric" min="0" step="1" type="number" className="mt-1 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label></div><button disabled={pending} className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:opacity-60">{pending ? "저장 중…" : "계약 완료 처리"}</button></>}
    {status === "COMPLETED" && <><input type="hidden" name="action" value="CANCEL" /><label className="block text-sm text-slate-800">취소 사유<textarea required name="reason" maxLength={4000} rows={2} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-3" /></label><button disabled={pending} className="min-h-11 rounded-lg border border-rose-800 px-4 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60">{pending ? "저장 중…" : "계약 취소"}</button></>}
    {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
    {message && <p role="status" className="text-sm text-[#3641c9]">{message}</p>}
  </form>;
}
