import { AppShell } from "@/components/shell/app-shell";
import { DeliveryForm } from "@/components/contracts/delivery-form";
import { ContractActionForm } from "@/components/contracts/contract-action-form";
import { DeliveryCorrectionForm } from "@/components/contracts/delivery-correction-form";
import { requireUser } from "@/features/auth/require-user";
import { listContracts } from "@/features/contracts/query";

export const dynamic = "force-dynamic";
export default async function ContractsPage({ searchParams }: { searchParams: Promise<{ status?: string; from?: string; to?: string; q?: string; page?: string }> }) {
  const user = await requireUser();
  const filters = await searchParams; const { items: contracts, page, pageCount } = await listContracts(filters, user);
  return <AppShell user={user} currentPath="/contracts" headerTitle="계약·출고">
    <h2 className="text-xl font-bold text-slate-900">계약과 출고 현황</h2>
    <form className="mb-4 flex flex-wrap gap-2"><input name="q" defaultValue={filters.q} placeholder="리드 ID 또는 차량명" className="rounded border border-slate-300 px-2 py-1 text-sm"/><select name="status" defaultValue={filters.status} className="rounded border border-slate-300 px-2 py-1 text-sm"><option value="">전체 상태</option><option value="IN_PROGRESS">진행</option><option value="COMPLETED">완료</option><option value="CANCELLED">취소</option></select><input name="from" type="date" defaultValue={filters.from} className="rounded border border-slate-300 px-2 py-1 text-sm"/><input name="to" type="date" defaultValue={filters.to} className="rounded border border-slate-300 px-2 py-1 text-sm"/><button className="rounded border border-slate-300 px-3 py-1 text-sm">조회</button></form><p className="mt-2 mb-6 text-sm text-slate-600">계약 담당 기준 · 완료 계약의 출고일을 한국시간 기준으로 등록합니다.</p>
    {!contracts.length ? <p className="rounded-xl border border-slate-200 bg-white p-8 text-slate-700">조회할 계약이 없습니다.</p> : <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {contracts.map((contract) => <li key={contract.id} className="flex flex-col justify-between gap-5 p-5 sm:flex-row">
        <div className="space-y-2 text-sm text-slate-700">
          <h3 className="font-semibold text-slate-900">{contract.lead.vehicle?.carModel ?? "차량 미입력"} · {contract.contractOwner.name}</h3>
          <p>{({ IN_PROGRESS: "계약 진행", COMPLETED: "계약 완료", CANCELLED: "계약 취소" })[contract.status]} · {contract.delivery?.status === "COMPLETED" ? "출고 완료" : "출고 미완료"}</p>
          <p>매출 {contract.revenue === null ? "미입력" : `${contract.revenue.toLocaleString("ko-KR")}원`}</p>
          <p className="text-xs tabular-nums">{contract.leadId} · {contract.id}</p>
          {contract.cancelReason && <p>취소 사유: {contract.cancelReason}</p>}
          {contract.delivery?.completedDate && <p>출고일 {contract.delivery.completedDate.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}</p>}
        </div>
        <div className="space-y-3">
          {(contract.status === "IN_PROGRESS" || contract.status === "COMPLETED") && <ContractActionForm contractId={contract.id} status={contract.status} />}
          {contract.status === "COMPLETED" && contract.delivery?.status !== "COMPLETED" && <DeliveryForm contractId={contract.id} />}
          {user.role === "ADMIN" && contract.delivery?.status === "COMPLETED" && contract.delivery.completedDate && <DeliveryCorrectionForm contractId={contract.id} completedDate={contract.delivery.completedDate} />}
        </div>
      </li>)}
    </ul>}{pageCount > 1 && <p className="mt-4 text-sm text-slate-600">페이지 {page} / {pageCount}</p>}
  </AppShell>;
}
