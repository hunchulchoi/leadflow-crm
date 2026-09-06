import { AppShell } from "@/components/shell/app-shell";
import { OpenPoolList } from "@/components/open-pool/open-pool-list";
import { requireUser } from "@/features/auth/require-user";
import { prisma } from "@/lib/db";
import { getPickQuota } from "@/features/open-pool/quota";

export const dynamic = "force-dynamic";

export default async function OpenPoolPage() {
  const user = await requireUser();
  const quota = await getPickQuota(user);
  const leads = await prisma.lead.findMany({
    where: { status: "OPEN_POOL" }, orderBy: [{ updatedAt: "asc" }, { id: "asc" }], take: 100,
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
      <p className="text-sm font-semibold tabular-nums text-teal-800">오늘 {quota.used}건 획득 · 남은 한도 {quota.remaining}건</p>
      <p className="text-xs text-slate-600">한국시간 자정 기준 · 조회 시점의 수치이며 최종 한도는 획득 시 확인합니다.</p>
      <p className="text-xs text-slate-600">대기순 최대 100건 표시 · 개인정보는 획득 전 마스킹됩니다.</p>
    </div>
    <OpenPoolList leads={previews} />
  </AppShell>;
}
