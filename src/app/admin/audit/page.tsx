import { AppShell } from "@/components/shell/app-shell";
import { requireAdmin } from "@/features/auth/require-user";
import { listAuditLogs } from "@/features/audit/query";

export const dynamic = "force-dynamic";

type AuditSearchParams = { actorId?: string; actor?: string; entityType?: string; action?: string; leadId?: string; from?: string; to?: string };

export default async function AuditPage({ searchParams }: { searchParams: Promise<AuditSearchParams> }) {
  const user = await requireAdmin();
  const filters = await searchParams;
  const logs = await listAuditLogs(filters);
  const hasFilters = Boolean(filters.actorId || filters.actor || filters.entityType || filters.action || filters.leadId || filters.from || filters.to);

  return (
    <AppShell user={user} currentPath="/admin/audit" headerTitle="감사 로그">
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">변경 기록</h2>
          <p className="mt-1 text-sm text-slate-600">최근 200건을 표시합니다. 개인정보가 포함될 수 있는 변경 원문은 표시하지 않습니다.</p>
        </div>
        <form className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input name="actor" defaultValue={filters.actor} placeholder="처리자 이름 또는 이메일" aria-label="처리자 이름 또는 이메일" className="min-h-11 rounded-lg border border-slate-300 px-3" />
          <select name="entityType" aria-label="대상 유형" defaultValue={filters.entityType ?? ""} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3">
            <option value="">모든 대상 유형</option>
            <option value="User">사용자</option>
            <option value="Lead">리드</option>
            <option value="Contract">계약</option>
            <option value="Delivery">출고</option>
            <option value="SystemSetting">시스템 설정</option>
          </select>
          <input name="action" defaultValue={filters.action} placeholder="작업 (예: UPDATE)" aria-label="작업" className="min-h-11 rounded-lg border border-slate-300 px-3" />
          <input name="leadId" defaultValue={filters.leadId} placeholder="리드 ID" aria-label="리드 ID" className="min-h-11 rounded-lg border border-slate-300 px-3" />
          <input name="from" aria-label="시작일" type="date" defaultValue={filters.from} className="min-h-11 rounded-lg border border-slate-300 px-3" />
          <input name="to" aria-label="종료일" type="date" defaultValue={filters.to} className="min-h-11 rounded-lg border border-slate-300 px-3" />
          <div className="flex gap-2">
            <button className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9]">필터 적용</button>
            {hasFilters && <a href="/admin/audit" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">초기화</a>}
          </div>
        </form>
        <p className="mt-4 text-sm font-medium text-slate-700" aria-live="polite">{logs.length}건의 기록</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr><th className="p-3 font-semibold">시각</th><th className="p-3 font-semibold">처리자</th><th className="p-3 font-semibold">대상</th><th className="p-3 font-semibold">작업</th><th className="p-3 font-semibold">요약</th></tr>
            </thead>
            <tbody>
              {logs.map((log) => <tr key={log.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="p-3 whitespace-nowrap tabular-nums">{log.createdAt.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</td>
                <td className="p-3">{log.actor?.name ?? "시스템"}<span className="block text-xs text-slate-500">{log.actor?.email ?? "자동 처리"}</span></td>
                <td className="p-3 font-medium">{log.leadId ?? `${log.entityType}:${log.entityId}`}</td>
                <td className="p-3"><span className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700">{log.action}</span></td>
                <td className="p-3 text-slate-700">{log.summary}</td>
              </tr>)}
              {logs.length === 0 && <tr><td className="p-8 text-center text-slate-600" colSpan={5}>조건에 맞는 변경 기록이 없습니다. 필터를 조정하거나 초기화해 보세요.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
