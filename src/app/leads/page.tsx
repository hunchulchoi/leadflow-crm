import Link from "next/link";

import { LeadTable } from "@/components/leads/lead-table";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";
import { listVisibleLeads } from "@/features/leads/queries";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const user = await requireUser();
  const leads = await listVisibleLeads({}, user);
  return <AppShell user={user} currentPath="/leads" headerTitle="리드 관리" headerAction={<Link href="/leads/new" className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">리드 등록</Link>}><div className="space-y-5"><section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-xl font-bold tracking-tight text-slate-900">리드 관리</h2><p className="mt-1 text-sm text-slate-600">최초 유입부터 현재 담당·상태까지 한 번에 확인합니다.</p></div><div className="flex gap-2"><input aria-label="리드 검색" className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm sm:w-64" placeholder="고객명·차량·초성 검색" /><button className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700">상태 필터</button></div></section><LeadTable leads={leads} /></div></AppShell>;
}
