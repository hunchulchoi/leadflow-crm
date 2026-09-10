import { AppShell } from "@/components/shell/app-shell";
import { OpenPoolList } from "@/components/open-pool/open-pool-list";
import { requireUser } from "@/features/auth/require-user";
import { prisma } from "@/lib/db";
import { getPickQuota } from "@/features/open-pool/quota";
import Link from "next/link";
import { openPoolPagination } from "@/features/open-pool/pagination";

export const dynamic = "force-dynamic";

export default async function OpenPoolPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const user = await requireUser();
  const quota = await getPickQuota(user);
  const params = await searchParams;
  const total = await prisma.lead.count({ where: { status: "OPEN_POOL" } });
  const paging = openPoolPagination(typeof params.page === "string" ? params.page : undefined, total);
  const leads = await prisma.lead.findMany({
    where: { status: "OPEN_POOL" }, orderBy: [{ updatedAt: "asc" }, { id: "asc" }], take: paging.take, skip: paging.skip,
    select: { id: true, createdAt: true, openPoolRound: true, contact: { select: { name: true } }, vehicle: { select: { carModel: true } }, sources: { where: { isFirstTouch: true }, take: 1, select: { media: true } }, openPoolEvents: { where: { type: { in: ["AUTO_OPEN", "MANUAL_OPEN", "REOPEN"] } }, orderBy: { occurredAt: "desc" }, take: 1, select: { reason: true } } },
  });
  const previews = leads.map((lead) => ({
    id: lead.id, name: lead.contact?.name ? `${Array.from(lead.contact.name)[0]}**` : "이름 미입력",
    carModel: lead.vehicle?.carModel ?? "문의 차량 미입력", media: lead.sources[0]?.media ?? "유입 미입력", round: lead.openPoolRound,
    reason: ({ THIRD_ABSENCE: "부재 누적", INACTIVITY: "미접촉 시간 경과" } as Record<string, string>)[lead.openPoolEvents[0]?.reason ?? ""] ?? "오픈 전환",
    registeredAt: lead.createdAt.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" }),
  }));
  return <AppShell user={user} currentPath="/open-pool" headerTitle="오픈DB">
    <div className="mb-6 space-y-2">
      <h2 className="text-xl font-bold text-slate-900">다시 상담할 고객 찾기</h2>
      <p className="text-sm text-slate-600">하루 최대 {quota.limit}건을 획득할 수 있습니다. 획득하면 내 담당 리드로 배정됩니다.</p>
      <p className="text-sm font-semibold tabular-nums text-[#3641c9]">오늘 {quota.used}건 획득 · 남은 한도 {quota.remaining}건</p>
      <p className="text-xs text-slate-600">한국시간 자정 기준 · 조회 시점의 수치이며 최종 한도는 획득 시 확인합니다.</p>
      <p className="text-xs text-slate-600">대기순 100건씩 표시 · 개인정보는 획득 전 마스킹됩니다. 획득·재배정에 따라 목록이 바뀔 수 있습니다.</p>
    </div>
    <OpenPoolList leads={previews} />
    <nav aria-label="오픈DB 페이지 이동" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="tabular-nums text-slate-700">전체 {total}건 · {paging.page} / {paging.pages}페이지</span>
      <div className="flex gap-2">
        {paging.page > 1 && <Link href={`/open-pool?page=${paging.page - 1}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-slate-800 hover:bg-slate-100">이전</Link>}
        {paging.page < paging.pages && <Link href={`/open-pool?page=${paging.page + 1}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-slate-800 hover:bg-slate-100">다음</Link>}
      </div>
    </nav>
  </AppShell>;
}
