import Link from "next/link";
import type { getMediaReport } from "@/features/analytics/media-report";
import { ConversionFunnel, MediaComparison } from "@/components/analytics/charts";

type Report = Awaited<ReturnType<typeof getMediaReport>>;
const money = (value: number) => `${value.toLocaleString("ko-KR")}원`;
export function AnalyticsReport({ report }: { report: Report }) {
  const stages = [
    { label: "유입 리드", leads: report.leads, color: "#475569" },
    { label: "통화 성공", leads: report.leads.filter((lead) => lead.called), color: "#0F766E" },
    { label: "견적 발송", leads: report.leads.filter((lead) => lead.quoted), color: "#B45309" },
    { label: "계약 전환", leads: report.leads.filter((lead) => lead.converted), color: "#15803D" },
  ];
  const totalSpend = report.rows.reduce((sum, row) => sum + (row.spend ?? 0), 0);
  const totalContracts = report.rows.reduce((sum, row) => sum + row.contracts, 0);
  const totalLeads = report.leads.length;
  const missingSpend = report.rows.filter((row) => row.spend === null);
  return <div className="space-y-6">
    {missingSpend.length > 0 && <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">광고비 미입력 매체: {missingSpend.map((row) => row.media).join(", ")}. CPL·CPA는 계산할 수 없습니다.</p>}
    <section aria-label="광고비 핵심 지표" className="grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold text-slate-600">입력 광고비</p><p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{money(totalSpend)}</p><p className="mt-1 text-xs text-slate-600">선택 월 매체·캠페인 입력 합계</p></div>
      <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold text-slate-600">완료 계약</p><p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{totalContracts}건</p><p className="mt-1 text-xs text-slate-600">취소 계약은 제외합니다.</p></div>
      <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold text-slate-600">전체 계약 CPA</p><p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{totalSpend && totalContracts ? money(Math.round(totalSpend / totalContracts)) : "계산 불가"}</p><p className="mt-1 text-xs text-slate-600">광고비 ÷ 완료 계약 건수</p></div>
    </section>
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">고유 리드 전환 현황</h2>
      <p className="mt-1 text-sm text-slate-600">유입 리드 대비 비율입니다. 지표를 펼치면 원본 리드를 확인할 수 있습니다.</p>
      <div className="mt-6"><ConversionFunnel stages={stages.map((stage) => ({ label: stage.label, count: stage.leads.length, color: stage.color }))} /></div>
      <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">{stages.map((stage) => <div key={stage.label}>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-slate-800">{stage.label} · <span className="tabular-nums">{stage.leads.length}건 / {totalLeads}건 ({totalLeads ? `${(stage.leads.length / totalLeads * 100).toFixed(1)}%` : "계산 불가"})</span></summary>
          <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto text-sm">
            {stage.leads.map((lead) => <li key={lead.id}><Link className="text-[#3641c9] underline underline-offset-4" href={`/leads/${encodeURIComponent(lead.id)}`}>{lead.id} · {lead.media}</Link></li>)}
            {!stage.leads.length && <li className="text-slate-600">해당 리드가 없습니다.</li>}
          </ul>
        </details>
      </div>)}</div>
    </section>
    <section className="rounded-xl border border-slate-200 bg-white">
      <h2 className="p-5 font-semibold text-slate-900">매체별 성과</h2>
      {!report.rows.length ? <p className="px-5 pb-6 text-sm text-slate-600">선택한 월에 등록된 리드가 없습니다.</p> : <>
        <div className="px-5 pb-5"><MediaComparison rows={report.rows.map((row) => ({ media: row.media, leads: row.leads, contracts: row.contracts }))} /></div>
        <div className="overflow-x-auto border-t border-slate-200">
        <table className="w-full min-w-[960px] text-right text-sm tabular-nums">
          <caption className="sr-only">선택 월 등록 리드의 현재까지 성과, 최초 유입 매체 기준</caption>
          <thead className="bg-slate-100 text-slate-700"><tr>{["매체", "유입", "통화", "견적", "계약 리드", "완료 계약", "광고비", "CPL", "유효통화 CPA", "견적 CPA", "계약 CPA", "계약률", "매출", "기여이익"].map((label) => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead>
          <tbody>{report.rows.map((row) => <tr key={row.media} className="border-t border-slate-200 text-slate-800">
            <th scope="row" className="px-4 py-3 text-left">{row.media}</th>
            {[row.leads, row.calls, row.quotes, row.converted, row.contracts, row.spend === null ? "미입력" : money(row.spend), row.costPerLead === null ? "계산 불가" : money(row.costPerLead), row.costPerCall === null ? "계산 불가" : money(row.costPerCall), row.costPerQuote === null ? "계산 불가" : money(row.costPerQuote), row.cpa === null ? "계산 불가" : money(row.cpa), `${row.contractRate}%`, money(row.revenue), money(row.contributionMargin)].map((value, i) => <td key={i} className="whitespace-nowrap px-4 py-3">{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
      </>}
    </section>
    <section className="space-y-2 text-sm leading-6 text-slate-700">
      <h2 className="font-semibold text-slate-900">지표 계산 기준</h2>
      <p>선택 월에 등록된 리드의 현재까지 이력을 집계합니다. 통화·견적·계약은 각각의 이력 유무로 판단하므로 누락 입력이 있으면 앞 단계보다 뒤 단계 수가 클 수 있습니다.</p>
      <p>광고 성과는 최초 유입매체에 귀속합니다. CPL = 광고비 ÷ 유입 리드, 유효통화 CPA = 광고비 ÷ 통화 성공 리드, 견적 CPA = 광고비 ÷ 견적 발송 리드, 계약 CPA = 광고비 ÷ 완료 계약 건수입니다. 취소 계약은 제외하며 광고비 미입력 또는 분모가 0이면 계산 불가입니다.</p>
    </section>
  </div>;
}
