import Link from "next/link";

import { LeadForm } from "@/components/leads/lead-form";
import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/features/auth/require-user";

export default async function NewLeadPage() {
  const user = await requireUser();
  return <AppShell user={user} currentPath="/leads" headerTitle="리드 등록"><div className="mx-auto max-w-3xl"><Link href="/leads" className="text-sm font-semibold text-[#3641c9] hover:underline">리드 목록으로 돌아가기</Link><section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-7"><h1 className="text-xl font-bold tracking-tight text-slate-900">수기 리드 등록</h1><p className="mt-1 text-sm leading-6 text-slate-600">최초 유입 정보는 이후 담당자 변경이나 오픈DB 재배정에도 보존됩니다.</p><div className="mt-7"><LeadForm /></div></section></div></AppShell>;
}
