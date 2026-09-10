import { AppShell } from "@/components/shell/app-shell";
import { OpenPoolList } from "@/components/open-pool/open-pool-list";
import { requireUser } from "@/features/auth/require-user";
import { prisma } from "@/lib/db";
import { getPickQuota } from "@/features/open-pool/quota";
import { getOpenPoolOperationsSummary } from "@/features/open-pool/operations-summary";
import Link from "next/link";
import { openPoolPagination } from "@/features/open-pool/pagination";

export const dynamic = "force-dynamic";

export default async function OpenPoolPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const user = await requireUser();
  const [quota, summary] = await Promise.all([getPickQuota(user), getOpenPoolOperationsSummary()]);
  const params = await searchParams;
  const total = await prisma.lead.count({ where: { status: "OPEN_POOL" } });
  const paging = openPoolPagination(typeof params.page === "string" ? params.page : undefined, total);
  const leads = await prisma.lead.findMany({
    where: { status: "OPEN_POOL" }, orderBy: [{ updatedAt: "asc" }, { id: "asc" }], take: paging.take, skip: paging.skip,
    select: { id: true, createdAt: true, openPoolRound: true, contact: { select: { name: true } }, vehicle: { select: { carModel: true } }, sources: { where: { isFirstTouch: true }, take: 1, select: { media: true } }, openPoolEvents: { where: { type: { in: ["AUTO_OPEN", "MANUAL_OPEN", "REOPEN"] } }, orderBy: { occurredAt: "desc" }, take: 1, select: { reason: true, occurredAt: true, type: true } } },
  });
  const previews = leads.map((lead) => ({
    id: lead.id, name: lead.contact?.name ? `${Array.from(lead.contact.name)[0]}**` : "이름 미입력",
    carModel: lead.vehicle?.carModel ?? "문의 차량 미입력", media: lead.sources[0]?.media ?? "유입 미입력", round: lead.openPoolRound,
    reason: ({ THIRD_ABSENCE: "부재 누적", INACTIVITY: "미접촉 시간 경과" } as Record<string, string>)[lead.openPoolEvents[0]?.reason ?? ""] ?? "오픈 전환",
    openedAt: lead.openPoolEvents[0]?.occurredAt.toISOString() ?? lead.createdAt.toISOString(),
    openType: ({ AUTO_OPEN: "자동 공개", MANUAL_OPEN: "수동 공개", REOPEN: "재공개" } as Record<string, string>)[lead.openPoolEvents[0]?.type ?? ""] ?? "오픈 전환",
    registeredAt: lead.createdAt.toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" }),
  }));
  return <AppShell user={user} currentPath="/open-pool" headerTitle="오픈DB">
    <div className="mb-5 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2"><div><h2 className="text-xl font-bold text-slate-900">오픈DB 운영</h2><p className="mt-1 text-sm text-slate-600">우선순위를 비교한 뒤 획득하면 내 담당 리드로 배정됩니다.</p></div><p className="rounded-md bg-[#eef2ff] px-3 py-1.5 text-sm font-semibold tabular-nums text-[#3641c9]">오늘 {quota.used}건 Pick · {quota.remaining}건 가능</p></div>
      <p className="text-xs text-slate-600">한국시간 자정 기준 · 최종 한도와 획득 가능 여부는 Pick 시 서버에서 다시 확인합니다.</p>
    </div>
    <dl className="mb-5 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {[['전체 공개', `${summary.opened}건`], ['Pick', `${summary.picked}건`], ['Pick 전환율', summary.pickRate === null ? '계산 불가' : `${summary.pickRate}%`], ['현재 풀', `${summary.currentlyOpen}건`], ['자동·수동 공개', `${summary.autoOpened} · ${summary.manuallyOpened}`], ['재공개', `${summary.reopened}건`]].map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5"><dt className="text-xs font-medium text-slate-600">{label}</dt><dd className="mt-1 text-lg font-bold tabular-nums text-slate-900">{value}</dd></div>)}
    </dl>
    <OpenPoolList leads={previews} canPick={quota.remaining > 0} />
    <nav aria-label="오픈DB 페이지 이동" className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="tabular-nums text-slate-700">전체 {total}건 · {paging.page} / {paging.pages}페이지</span>
      <div className="flex gap-2">
        {paging.page > 1 && <Link href={`/open-pool?page=${paging.page - 1}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-slate-800 hover:bg-slate-100">이전</Link>}
        {paging.page < paging.pages && <Link href={`/open-pool?page=${paging.page + 1}`} className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-slate-800 hover:bg-slate-100">다음</Link>}
      </div>
    </nav>
  </AppShell>;
}
