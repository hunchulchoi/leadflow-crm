import { AppShell } from "@/components/shell/app-shell";
import { DeliveryForm } from "@/components/contracts/delivery-form";
import { requireUser } from "@/features/auth/require-user";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export default async function ContractsPage() {
  const user = await requireUser();
  const contracts = await prisma.contract.findMany({ where: user.role === "ADMIN" ? {} : { contractOwnerId: user.id }, orderBy: { createdAt: "desc" }, take: 100, include: { delivery: true, contractOwner: { select: { name: true } }, lead: { select: { id: true, vehicle: { select: { carModel: true } } } } } });
  return <AppShell user={user} currentPath="/contracts" headerTitle="계약·출고">
    <h2 className="text-xl font-bold text-slate-900">계약과 출고 현황</h2>
    <p className="mt-2 mb-6 text-sm text-slate-600">계약 담당 기준 최근 100건 · 완료 계약의 출고일을 한국시간 기준으로 등록합니다.</p>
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
        {contract.status === "COMPLETED" && contract.delivery?.status !== "COMPLETED" && <DeliveryForm contractId={contract.id} />}
      </li>)}
    </ul>}
  </AppShell>;
}
