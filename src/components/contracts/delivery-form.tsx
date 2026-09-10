"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
export function DeliveryForm({ contractId }: { contractId: string }) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const date = new FormData(event.currentTarget).get("date");
    busy.current = true; setPending(true); setError("");
    try {
      const response = await fetch(`/api/contracts/${encodeURIComponent(contractId)}/delivery`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ completedDate: `${date}T00:00:00+09:00` }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error ?? "저장하지 못했습니다."); return; }
      setSaved(true); router.refresh();
    } catch { setError("연결을 확인한 뒤 출고 상태를 새로 조회해 주세요."); }
    finally { busy.current = false; setPending(false); }
  }
  if (saved) return <p role="status" className="text-sm text-[#3641c9]">출고 완료를 저장했습니다.</p>;
  return <form onSubmit={submit} className="space-y-3">
    <label className="block text-sm text-slate-700">출고 완료일<input required name="date" type="date" className="mt-1 block min-h-11 rounded-lg border border-slate-300 bg-white px-3" /></label>
    {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
    <button disabled={pending} className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:opacity-60">{pending ? "저장 중…" : "출고 완료 처리"}</button>
  </form>;
}
