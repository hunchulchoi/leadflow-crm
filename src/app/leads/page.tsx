import Link from "next/link";

import { LeadGrid } from "@/components/leads/lead-grid";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";
import { listVisibleLeadPage } from "@/features/leads/queries";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const user = await requireUser();
  const initialPage = await listVisibleLeadPage({}, user);
  return (
    <AppShell
      user={user}
      currentPath="/leads"
      headerTitle="리드 관리"
      headerAction={(
        <Link href="/leads/new" className="rounded-lg bg-[#465fff] px-3 py-2 text-sm font-semibold text-white hover:bg-[#3641c9]">
          리드 등록
        </Link>
      )}
    >
      <div className="space-y-5">
        <section>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">리드 관리</h2>
          <p className="mt-1 text-sm text-slate-700">권한 범위 내 리드를 검색·필터·정렬하고 상세 이력으로 바로 이동합니다.</p>
        </section>
        <LeadGrid initialPage={initialPage} />
      </div>
    </AppShell>
  );
}
