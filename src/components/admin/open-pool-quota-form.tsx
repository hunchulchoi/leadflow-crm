"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function OpenPoolQuotaForm({ limit }: { limit: number }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setMessage(""); setError("");
    try {
      const value = Number(new FormData(event.currentTarget).get("defaultRepLimit"));
      const response = await fetch("/api/admin/open-pool-quota", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ defaultRepLimit: value }) });
      const body = await response.json();
      if (!response.ok) { setError(body.error ?? "설정을 저장하지 못했습니다."); return; }
      setMessage("일일 Pick 한도를 저장했습니다."); router.refresh();
    } catch { setError("연결을 확인한 뒤 설정값을 다시 확인해 주세요."); }
    finally { setPending(false); }
  }
  return <form onSubmit={submit} className="mt-5 max-w-md space-y-4"><label className="block text-sm font-medium text-slate-800">영업사원 1인 일일 Pick 한도<input name="defaultRepLimit" defaultValue={limit} min="1" max="100" required inputMode="numeric" type="number" className="mt-2 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label><p className="text-xs text-slate-600">한국시간 자정에 새 한도가 적용됩니다. 획득 시 서버가 이 값을 다시 검사합니다.</p>{error && <p role="alert" className="text-sm text-rose-800">{error}</p>}{message && <p role="status" className="text-sm text-[#3641c9]">{message}</p>}<button disabled={pending} className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9] disabled:opacity-60">{pending ? "저장 중…" : "한도 저장"}</button></form>;
}
