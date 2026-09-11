import Link from "next/link";
import type { ReactNode } from "react";
import { CircleCheck, CircleX, Clock3, PackageCheck, Search } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { ContractActionModal } from "@/components/contracts/contract-action-modal";
import { requireUser } from "@/features/auth/require-user";
import { listContracts } from "@/features/contracts/query";

const contractStatus = {
  IN_PROGRESS: { label: "계약 진행", className: "bg-amber-50 text-amber-900", Icon: Clock3 },
  COMPLETED: { label: "계약 완료", className: "bg-emerald-50 text-emerald-900", Icon: CircleCheck },
  CANCELLED: { label: "계약 취소", className: "bg-rose-50 text-rose-800", Icon: CircleX },
} as const;

const formatDate = (date: Date) => date.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
const money = (value: number | null) => value === null ? "미입력" : `${value.toLocaleString("ko-KR")}원`;

function HighlightMatch({ text, query }: { text: string; query: string }): ReactNode {
  const term = query.trim();
  if (!term) return text;
  const normalizedText = text.toLocaleLowerCase("ko-KR");
  const normalizedTerm = term.toLocaleLowerCase("ko-KR");
  const parts: ReactNode[] = [];
  let cursor = 0;
  let matchAt = normalizedText.indexOf(normalizedTerm, cursor);
  while (matchAt !== -1) {
    if (matchAt > cursor) parts.push(text.slice(cursor, matchAt));
    parts.push(<mark key={matchAt} className="rounded bg-amber-200 px-0.5 font-semibold text-slate-950">{text.slice(matchAt, matchAt + term.length)}</mark>);
    cursor = matchAt + term.length;
    matchAt = normalizedText.indexOf(normalizedTerm, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts.length ? parts : text;
}

export const dynamic = "force-dynamic";

export default async function ContractsPage({ searchParams }: { searchParams: Promise<{ status?: string; from?: string; to?: string; q?: string; page?: string }> }) {
  const user = await requireUser();
  const filters = await searchParams;
  const { items: contracts, page, pageCount } = await listContracts(filters, user);
  const query = filters.q?.trim() ?? "";

  return <AppShell user={user} currentPath="/contracts" headerTitle="계약·출고">
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">계약과 출고 현황</h2>
          <p className="mt-2 text-sm text-slate-600">계약 담당 기준 · 완료 계약의 출고일은 한국시간으로 기록합니다.</p>
        </div>
        <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold tabular-nums text-slate-700">{query ? <><span className="font-normal">“{query}” 결과 · </span>현재 {contracts.length}건</> : <>현재 {contracts.length}건</>}</p>
      </header>

      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-[minmax(14rem,1fr)_10rem_repeat(2,minmax(9rem,1fr))_auto]">
        <label className="relative">
          <span className="sr-only">계약 검색</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input name="q" defaultValue={filters.q} placeholder="리드 ID 또는 차량명" className="min-h-11 w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500" />
        </label>
        <label><span className="sr-only">계약 상태</span><select name="status" defaultValue={filters.status} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"><option value="">전체 상태</option><option value="IN_PROGRESS">계약 진행</option><option value="COMPLETED">계약 완료</option><option value="CANCELLED">계약 취소</option></select></label>
        <label><span className="sr-only">시작일</span><input name="from" type="date" defaultValue={filters.from} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900" /></label>
        <label><span className="sr-only">종료일</span><input name="to" type="date" defaultValue={filters.to} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900" /></label>
        <button className="min-h-11 rounded-lg bg-[#465fff] px-5 text-sm font-semibold text-white hover:bg-[#3641c9]">조회</button>
      </form>

      {!contracts.length ? <section className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center"><PackageCheck aria-hidden="true" className="mx-auto size-8 text-slate-400" /><h3 className="mt-4 font-semibold text-slate-900">조회할 계약이 없습니다.</h3><p className="mt-1 text-sm text-slate-600">검색 조건이나 기간을 조정해 주세요.</p></section> : <section aria-label="계약과 출고 목록" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-left text-sm">
            <caption className="sr-only">계약과 출고 현황 grid</caption>
            <thead className="bg-slate-100 text-xs font-semibold text-slate-700"><tr>{["차량", "담당자", "리드 ID", "계약", "출고", "계약일", "출고일", "매출", "처리"].map((label) => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead>
            <tbody>{contracts.map((contract) => {
              const status = contractStatus[contract.status];
              const StatusIcon = status.Icon;
              const deliveryCompleted = contract.delivery?.status === "COMPLETED";
              const hasAction = contract.status === "IN_PROGRESS" || contract.status === "COMPLETED" || (user.role === "ADMIN" && deliveryCompleted);
              return <tr key={contract.id} className={`border-t border-slate-200 align-top ${query ? "bg-amber-50 hover:bg-amber-100" : "odd:bg-white even:bg-slate-50/70 hover:bg-[#eef2ff]"}`}>
                <td className="min-w-44 px-4 py-4"><Link href={`/leads/${encodeURIComponent(contract.leadId)}`} className="font-semibold text-slate-900 hover:text-[#3641c9] hover:underline"><HighlightMatch text={contract.lead.vehicle?.carModel ?? "차량 미입력"} query={query} /></Link></td>
                <td className="whitespace-nowrap px-4 py-4 text-slate-700">{contract.contractOwner.name}</td>
                <td className="whitespace-nowrap px-4 py-4 text-xs tabular-nums text-slate-600"><HighlightMatch text={contract.leadId} query={query} /></td>
                <td className="px-4 py-4"><span className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${status.className}`}><StatusIcon aria-hidden="true" className="size-3.5" />{status.label}</span>{contract.cancelReason && <p className="mt-2 max-w-48 text-xs leading-5 text-rose-800">취소: {contract.cancelReason}</p>}</td>
                <td className="px-4 py-4"><span className={`inline-flex items-center gap-1 font-semibold ${deliveryCompleted ? "text-emerald-800" : "text-slate-700"}`}><PackageCheck aria-hidden="true" className="size-4" />{deliveryCompleted ? "출고 완료" : "출고 대기"}</span></td>
                <td className="whitespace-nowrap px-4 py-4 tabular-nums text-slate-700">{contract.contractDate ? formatDate(contract.contractDate) : "미입력"}</td>
                <td className="whitespace-nowrap px-4 py-4 tabular-nums text-slate-700">{contract.delivery?.completedDate ? formatDate(contract.delivery.completedDate) : "미정"}</td>
                <td className="whitespace-nowrap px-4 py-4 text-right font-semibold tabular-nums text-slate-900">{money(contract.revenue)}</td>
                <td className="min-w-48 px-4 py-3">{hasAction ? <ContractActionModal contractId={contract.id} contractStatus={contract.status} deliveryCompleted={deliveryCompleted} deliveryCompletedDate={contract.delivery?.completedDate ?? undefined} isAdmin={user.role === "ADMIN"} vehicleName={contract.lead.vehicle?.carModel ?? "차량 미입력"} /> : <span className="text-sm text-slate-500">처리 없음</span>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </section>}
      {pageCount > 1 && <p className="text-center text-sm tabular-nums text-slate-600">페이지 {page} / {pageCount}</p>}
    </div>
  </AppShell>;
}
