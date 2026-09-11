import { AppShell } from "@/components/shell/app-shell";
import { AnalyticsReport } from "@/components/analytics/analytics-report";
import { requireAdmin } from "@/features/auth/require-user";
import { getMediaReport } from "@/features/analytics/media-report";
import { getEmployeeReport } from "@/features/analytics/employee-report";
import { EmployeeReport } from "@/components/analytics/employee-report";
import { DailyReport } from "@/components/analytics/daily-report";
import { OpenPoolReport } from "@/components/analytics/open-pool-report";
import { getOpenPoolReport } from "@/features/analytics/open-pool-report";
import { Download, ChartNoAxesCombined } from "lucide-react";
import styles from "./analytics.module.css";

export const dynamic = "force-dynamic";
export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireAdmin();
  const params = await searchParams;
  const current = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 7);
  const month = typeof params.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month) ? params.month : current;
  const [report, employeeReport, openPoolReport] = await Promise.all([getMediaReport(month), getEmployeeReport(month), getOpenPoolReport(month)]);
  return <AppShell user={user} currentPath="/analytics" headerTitle="통계">
    <div className={styles.page}>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-900"><ChartNoAxesCombined aria-hidden="true" className="text-[#3641c9]" />광고매체 성과</h2>
        <p className="mt-2 text-sm text-slate-600">선택 월 등록 리드 · 현재까지 누적 성과</p>
        <p className="mt-2 inline-flex rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">합성 데이터 (Synthetic)</p>
      </div>
      <form className="flex items-end gap-2">
        <label className="text-sm text-slate-700">리드 등록월 (한국시간)<input type="month" name="month" defaultValue={month} required className="mt-2 block min-h-11 rounded-lg border border-slate-300 bg-white px-3" /></label>
        <button className="min-h-11 rounded-lg bg-[#465fff] px-4 text-sm font-semibold text-white hover:bg-[#3641c9]">조회</button>
      </form>
      <a href={`/api/admin/analytics/media.csv?month=${encodeURIComponent(month)}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800"><Download size={16} aria-hidden="true" />CSV 다운로드</a>
    </div>
    <nav aria-label="통계 섹션" className={styles.navigation}>
      <a href="#media-report">광고 성과</a><a href="#daily-report">일별 추이</a><a href="#employee-report">직원 성과</a><a href="#open-pool-report">오픈DB</a>
    </nav>
    <div id="media-report">
    <AnalyticsReport report={report} />
    </div>
    <div id="daily-report">
    <DailyReport rows={report.daily} />
    </div>
    <div id="employee-report">
    <EmployeeReport report={employeeReport} />
    </div>
    <div id="open-pool-report">
    <OpenPoolReport report={openPoolReport} />
    </div>
    </div>
  </AppShell>;
}
