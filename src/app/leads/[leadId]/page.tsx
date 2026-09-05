import Link from "next/link";
import { notFound } from "next/navigation";

import { HistoryTimeline, type TimelineEvent } from "@/components/leads/history-timeline";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";
import { getLeadWorkspace } from "@/features/leads/queries";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ leadId: string }> }) {
  const user = await requireUser();
  const { leadId } = await params;
  const lead = await getLeadWorkspace(leadId, user);
  if (!lead) notFound();
  const events: TimelineEvent[] = [
    ...lead.assignments.map((event) => ({ id: `assignment-${event.id}`, occurredAt: event.occurredAt, title: "담당자 배정", detail: `${event.assignee.name}${event.reason ? ` · ${event.reason}` : ""}`, actorName: event.actorId ? undefined : null })),
    ...lead.consultationEvents.map((event) => ({ id: `consultation-${event.id}`, occurredAt: event.occurredAt, title: event.type, detail: event.memo, actorName: event.user.name })),
    ...lead.openPoolEvents.map((event) => ({ id: `open-${event.id}`, occurredAt: event.occurredAt, title: `오픈DB ${event.type}`, detail: event.reason, actorName: event.user?.name })),
    ...lead.contracts.map((event) => ({ id: `contract-${event.id}`, occurredAt: event.createdAt, title: `계약 ${event.status}`, detail: event.cancelReason, actorName: event.contractOwner.name })),
  ].sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime());
  return <AppShell user={user} currentPath="/leads" headerTitle="리드 상세"><div className="space-y-5"><Link href="/leads" className="text-sm font-medium text-teal-800 hover:underline">← 리드 목록</Link><section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><h2 className="text-xl font-bold text-slate-900">{lead.contact?.name ?? "이름 미입력"}</h2><p className="mt-1 text-sm text-slate-600">{lead.vehicle?.carModel ?? "문의 차량 미입력"} · 최초 유입 {lead.sources.find((source) => source.isFirstTouch)?.media ?? "-"}</p><p className="mt-2 text-xs tabular-nums text-slate-500">{lead.id}</p></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">{lead.status}</span></div><div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3"><p><span className="block text-xs text-slate-500">현재 담당</span><b className="mt-1 block text-slate-900">{lead.assignedUser?.name ?? "미배정"}</b></p><p><span className="block text-xs text-slate-500">오픈DB 회차</span><b className="mt-1 block tabular-nums text-slate-900">{lead.openPoolRound}회</b></p><p><span className="block text-xs text-slate-500">다음 액션</span><b className="mt-1 block text-slate-900">{lead.nextActionAt?.toLocaleString("ko-KR") ?? "미정"}</b></p></div></section><section className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="font-semibold text-slate-900">전체 이력</h3><p className="mt-1 text-xs text-slate-500">배정·상담·오픈DB·계약 이벤트를 시간순으로 보여줍니다.</p><div className="mt-6"><HistoryTimeline events={events} /></div></section></div></AppShell>;
}
