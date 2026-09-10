import Link from "next/link";
import { CalendarCheck, ChevronRight, Clock3, PhoneCall } from "lucide-react";

import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";
import { getTodayQueue } from "@/features/consultations/today-query";

export const dynamic = "force-dynamic";

function formatDueTime(value: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(value);
}

export default async function TodayPage() {
  const user = await requireUser();
  const leads = await getTodayQueue(user);

  return (
    <AppShell user={user} currentPath="/today" headerTitle="오늘의 상담">
      <div className="space-y-6">
        <section className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">오늘 처리할 상담</h2>
            <p className="mt-1 text-sm text-slate-600">재통화 예약과 기한이 지난 후속 조치를 빠른 순서로 확인하세요.</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-lg bg-[#eef2ff] px-3 py-2 text-sm text-[#27318f] sm:self-auto">
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            <span className="font-semibold tabular-nums">{leads.length}건</span>
            <span>처리 대기</span>
          </div>
        </section>

        {leads.length === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#eef2ff] text-[#465fff]">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">지금 처리할 상담이 없습니다</h3>
            <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-600">새 상담을 기록할 때 다음 행동 시간을 등록하면 이 목록에서 놓치지 않고 관리할 수 있습니다.</p>
            <Link href="/leads" className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#3641c9]">리드 목록 보기</Link>
          </section>
        ) : (
          <section aria-label="상담 처리 대기 목록" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="grid grid-cols-[84px_minmax(0,1fr)_auto] gap-3 border-b border-slate-200 bg-slate-100 px-4 py-3 text-xs font-semibold text-slate-600 sm:grid-cols-[116px_minmax(0,1fr)_minmax(120px,0.7fr)_auto]">
              <span>예약 시각</span><span>고객 · 문의차량</span><span className="hidden sm:block">최초 유입</span><span className="sr-only">상세 보기</span>
            </div>
            <div className="divide-y divide-slate-200">
              {leads.map((lead) => (
                <Link key={lead.id} href={`/leads/${lead.id}`} className="group grid min-h-18 grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-[#eef2ff]/60 sm:grid-cols-[116px_minmax(0,1fr)_minmax(120px,0.7fr)_auto]">
                  <span className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold tabular-nums text-[#3641c9]"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" />{lead.nextActionAt ? formatDueTime(lead.nextActionAt) : "-"}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{lead.contact?.name ?? "이름 미입력"}</span><span className="mt-0.5 block truncate text-xs text-slate-600">{lead.vehicle?.carModel ?? "차량 미입력"}</span></span>
                  <span className="hidden truncate text-sm text-slate-600 sm:block">{lead.sources[0]?.media ?? "유입 미입력"}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors group-hover:bg-white group-hover:text-[#3641c9]"><ChevronRight className="h-4 w-4" aria-hidden="true" /><span className="sr-only">상세 상담 기록 보기</span></span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="flex items-center gap-2 text-xs text-slate-600"><PhoneCall className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />목록을 선택하면 고객 이력과 상담 기록을 바로 이어서 확인할 수 있습니다.</p>
      </div>
    </AppShell>
  );
}
