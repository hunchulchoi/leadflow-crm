import Link from "next/link";
import type { getMediaReport } from "@/features/analytics/media-report";

type Report = Awaited<ReturnType<typeof getMediaReport>>;
const money = (value: number) => `${value.toLocaleString("ko-KR")}원`;
export function AnalyticsReport({ report }: { report: Report }) {
  const stages = [
    { label: "유입 리드", leads: report.leads, color: "#475569" },
    { label: "통화 성공", leads: report.leads.filter((lead) => lead.called), color: "#0f766e" },
    { label: "견적 발송", leads: report.leads.filter((lead) => lead.quoted), color: "#b45309" },
    { label: "계약 전환", leads: report.leads.filter((lead) => lead.converted), color: "#15803d" },
  ];
  return <div className="space-y-6">
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">고유 리드 전환 현황</h2>
      <p className="mt-1 text-sm text-slate-600">유입 리드 대비 비율입니다. 지표를 펼치면 원본 리드를 확인할 수 있습니다.</p>
      <div className="mt-6 space-y-5">{stages.map((stage) => <div key={stage.label}>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-slate-800">{stage.label} · <span className="tabular-nums">{stage.leads.length}건 / {report.leads.length}건 ({report.leads.length ? `${(stage.leads.length / report.leads.length * 100).toFixed(1)}%` : "계산 불가"})</span></summary>
          <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto text-sm">
            {stage.leads.map((lead) => <li key={lead.id}><Link className="text-teal-800 underline underline-offset-4" href={`/leads/${encodeURIComponent(lead.id)}`}>{lead.id} · {lead.media}</Link></li>)}
            {!stage.leads.length && <li className="text-slate-600">해당 리드가 없습니다.</li>}
          </ul>
        </details>
        <div aria-hidden="true" className="mt-2 h-4 bg-slate-100"><div className="h-full" style={{ width: `${report.leads.length ? stage.leads.length / report.leads.length * 100 : 0}%`, backgroundColor: stage.color }} /></div>
      </div>)}</div>
    </section>
    <section className="rounded-xl border border-slate-200 bg-white">
      <h2 className="p-5 font-semibold text-slate-900">매체별 성과</h2>
      {!report.rows.length ? <p className="px-5 pb-6 text-sm text-slate-600">선택한 월에 등록된 리드가 없습니다.</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-right text-sm tabular-nums">
          <caption className="sr-only">선택 월 등록 리드의 현재까지 성과, 최초 유입 매체 기준</caption>
          <thead className="bg-slate-100 text-slate-700"><tr>{["매체", "유입", "통화", "견적", "계약 리드", "계약 건수", "계약률", "계약 CPA", "매출", "기여이익"].map((label) => <th key={label} scope="col" className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead>
          <tbody>{report.rows.map((row) => <tr key={row.media} className="border-t border-slate-200 text-slate-800">
            <th scope="row" className="px-4 py-3 text-left">{row.media}</th>
            {[row.leads, row.calls, row.quotes, row.converted, row.contracts, `${row.contractRate}%`, row.cpa === null ? "계산 불가" : money(row.cpa), money(row.revenue), money(row.contributionMargin)].map((value, i) => <td key={i} className="whitespace-nowrap px-4 py-3">{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
    <section className="space-y-2 text-sm leading-6 text-slate-700">
      <h2 className="font-semibold text-slate-900">지표 계산 기준</h2>
      <p>선택 월에 등록된 리드의 현재까지 이력을 집계합니다. 통화·견적·계약은 각각의 이력 유무로 판단하므로 누락 입력이 있으면 앞 단계보다 뒤 단계 수가 클 수 있습니다.</p>
      <p>계약률 = 계약 완료가 있는 고유 리드 ÷ 유입 리드. 계약 CPA = 해당 월 매체 광고비 ÷ 완료 계약 건수. 취소 계약은 제외하며 광고비 미입력 또는 계약 0건이면 CPA는 계산 불가입니다. 미입력 매출·기여이익은 합계에서 0원으로 처리합니다.</p>
    </section>
  </div>;
}
