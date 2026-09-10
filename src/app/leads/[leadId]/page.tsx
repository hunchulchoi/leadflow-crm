import Link from "next/link";
import { notFound } from "next/navigation";

import { HistoryTimeline, type TimelineEvent } from "@/components/leads/history-timeline";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";
import { getLeadWorkspace } from "@/features/leads/queries";
import { ConsultationForm } from "@/components/leads/consultation-form";
import { ContractForm } from "@/components/contracts/contract-form";
import { ReassignForm } from "@/components/leads/reassign-form";
import { prisma } from "@/lib/db";
import { decryptContactOrNull, requireContactKeys } from "@/lib/crypto/contact-crypto";
import { CONSULTATION_TYPE_LABELS, CONTRACT_STATUS_LABELS, LEAD_STATUS_LABELS, OPEN_POOL_EVENT_LABELS } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export default async function LeadDetailPage({ params }: { params: Promise<{ leadId: string }> }) {
  const user = await requireUser();
  const { leadId } = await params;
  const lead = await getLeadWorkspace(leadId, user);
  if (!lead) notFound();
  const contactKeys = requireContactKeys();
  const phone = lead.contact?.encryptedPhone ? (decryptContactOrNull(lead.contact.encryptedPhone, contactKeys.encryptionKey) ?? "복호화 불가") : "미입력";
  const email = lead.contact?.encryptedEmail ? (decryptContactOrNull(lead.contact.encryptedEmail, contactKeys.encryptionKey) ?? "복호화 불가") : "미입력";
  const firstSource = lead.sources.find((source) => source.isFirstTouch);
  const assignees = user.role === "ADMIN" ? await prisma.user.findMany({ where: { role: "SALES_REP", isActive: true }, orderBy: [{ isWorking: "desc" }, { name: "asc" }], select: { id: true, name: true, isWorking: true } }) : [];
  const events: TimelineEvent[] = [
    ...lead.assignments.map((event) => ({ id: `assignment-${event.id}`, occurredAt: event.occurredAt, title: "담당자 배정", detail: `${event.assignee?.name ?? "담당자 미지정"}${event.reason ? ` · ${event.reason}` : ""}`, actorName: event.actorId ? undefined : null })),
    ...lead.consultationEvents.map((event) => ({ id: `consultation-${event.id}`, occurredAt: event.occurredAt, title: CONSULTATION_TYPE_LABELS[event.type] ?? event.type, detail: event.memo, actorName: event.user?.name ?? "작성자 미상" })),
    ...lead.openPoolEvents.map((event) => ({ id: `open-${event.id}`, occurredAt: event.occurredAt, title: `오픈DB ${OPEN_POOL_EVENT_LABELS[event.type] ?? event.type}`, detail: event.reason, actorName: event.user?.name })),
    ...lead.contracts.map((event) => ({ id: `contract-${event.id}`, occurredAt: event.createdAt, title: `계약 ${CONTRACT_STATUS_LABELS[event.status] ?? event.status}`, detail: event.cancelReason, actorName: event.contractOwner?.name ?? "계약자 미상" })),
  ].sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime());
  return <AppShell user={user} currentPath="/leads" headerTitle="리드 상세">
    <div className="space-y-5">
      <Link href="/leads" className="text-sm font-medium text-[#3641c9] hover:underline">리드 목록으로 돌아가기</Link>
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{lead.contact?.name ?? "이름 미입력"}</h2>
            <p className="mt-1 text-sm text-slate-600">{lead.vehicle?.carModel ?? "문의 차량 미입력"} · 최초 유입 {firstSource?.media ?? "-"}</p>
            <p className="mt-2 text-xs tabular-nums text-slate-600">{lead.id}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700">{LEAD_STATUS_LABELS[lead.status] ?? lead.status}</span>
        </div>
        <dl className="mt-5 grid gap-4 border-t border-slate-200 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div><dt className="text-slate-600">현재 담당</dt><dd className="mt-1 font-semibold">{lead.assignedUser?.name ?? "미배정"}</dd></div>
          <div><dt className="text-slate-600">연락처</dt><dd className="mt-1 font-semibold tabular-nums">{phone ?? "미입력"}</dd></div>
          <div><dt className="text-slate-600">이메일</dt><dd className="mt-1 break-all font-semibold">{email ?? "미입력"}</dd></div>
          <div><dt className="text-slate-600">캠페인</dt><dd className="mt-1 font-semibold">{firstSource?.campaign ?? "미입력"}</dd></div>
          <div><dt className="text-slate-600">광고 소재</dt><dd className="mt-1 font-semibold">{firstSource?.creative ?? "미입력"}</dd></div>
          <div><dt className="text-slate-600">오픈DB 회차</dt><dd className="mt-1 font-semibold">{lead.openPoolRound}회</dd></div>
          <div><dt className="text-slate-600">다음 연락 (한국시간)</dt><dd className="mt-1 font-semibold">{lead.nextActionAt?.toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) ?? "미정"}</dd></div>
        </dl>
      </section>
      {user.role === "ADMIN" && <ReassignForm leadId={lead.id} currentAssigneeId={lead.assignedUserId} assignees={assignees} />}
      <ConsultationForm leadId={lead.id} version={lead.version} />
      {lead.status !== "CANCELLED" && <ContractForm leadId={lead.id} />}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-slate-900">전체 이력</h3>
        <p className="mt-1 text-xs text-slate-600">배정·상담·오픈DB·계약 이벤트를 시간순으로 보여줍니다.</p>
        <div className="mt-6"><HistoryTimeline events={events} /></div>
      </section>
    </div>
  </AppShell>;
}
