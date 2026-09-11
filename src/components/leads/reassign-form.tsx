"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Assignee = { id: string; name: string; isWorking: boolean };

export function ReassignForm({ leadId, currentAssigneeId, assignees }: { leadId: string; currentAssigneeId: string | null; assignees: Assignee[] }) {
  const router = useRouter();
  const [assigneeId, setAssigneeId] = useState(assignees.find((assignee) => assignee.id !== currentAssigneeId)?.id ?? "");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selected = assignees.find((assignee) => assignee.id === assigneeId);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/leads/${encodeURIComponent(leadId)}/assignment`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assigneeId, reason }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "담당자를 변경하지 못했습니다.");
      setMessage("담당자를 변경했습니다. 변경 이력과 감사 로그에 기록되었습니다.");
      setReason("");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "담당자를 변경하지 못했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!assignees.length) return <section className="rounded-xl border border-amber-200 bg-amber-50 p-4"><h3 className="font-semibold text-amber-950">수동 담당자 변경</h3><p className="mt-1 text-sm text-amber-900">배정 가능한 활성 영업사원이 없습니다. 사용자 관리에서 계정 상태를 확인하세요.</p></section>;

  return (
    <section aria-labelledby="reassign-heading" className="rounded-xl border border-slate-200 bg-white p-5">
      <div>
        <h3 id="reassign-heading" className="font-semibold text-slate-900">수동 담당자 변경</h3>
        <p className="mt-1 text-sm text-slate-600">현재 담당을 바꾸면 사유와 변경자가 이력·감사 로그에 함께 보존됩니다.</p>
      </div>
      <form onSubmit={onSubmit} className="mt-5 grid gap-4 lg:grid-cols-[minmax(11rem,.72fr)_minmax(18rem,1.8fr)_auto] lg:items-start">
        <label className="block min-w-0 text-sm font-semibold text-slate-700">
          새 담당자
          <select value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)} required className="mt-2 block h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20">
            {assignees.map((assignee) => <option key={assignee.id} value={assignee.id} disabled={assignee.id === currentAssigneeId}>{assignee.name}{assignee.id === currentAssigneeId ? " (현재 담당)" : assignee.isWorking ? "" : " (휴무)"}</option>)}
          </select>
          {selected && <span className="mt-1 block text-xs font-normal text-slate-600">{selected.isWorking ? "근무 상태입니다." : "휴무 상태입니다. 수동 배정 전 확인하세요."}</span>}
        </label>
        <label className="block min-w-0 text-sm font-semibold text-slate-700">
          변경 사유 <span className="text-red-700">*</span>
          <input value={reason} onChange={(event) => setReason(event.target.value)} minLength={3} maxLength={500} required placeholder="예: 고객 요청으로 담당자 변경" className="mt-2 block h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:border-[#0f5f6b] focus:outline-none focus:ring-2 focus:ring-[#0f5f6b]/20" />
        </label>
        <button type="submit" disabled={isSubmitting || !assigneeId || assigneeId === currentAssigneeId} className="h-10 rounded-md bg-[#0f5f6b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0c4e58] disabled:cursor-not-allowed disabled:bg-slate-400 lg:mt-[29px]">
          {isSubmitting ? "변경 중…" : "담당자 변경"}
        </button>
      </form>
      {message && <p role="status" className={`mt-4 rounded-lg px-3 py-2 text-sm ${message.includes("변경했습니다") ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{message}</p>}
    </section>
  );
}
