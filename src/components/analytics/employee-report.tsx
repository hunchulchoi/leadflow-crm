import { RankBars } from "@/components/analytics/charts";

type EmployeeMetric = { userId: string; name: string; newAssignments: number; openPicks: number; calls: number; quotes: number; callRate: number; quoteRate: number; firstContactMinutes: number | null; contracts: number; contributionMargin: number; contractRate: number };

const number = new Intl.NumberFormat("ko-KR");

export function EmployeeReport({ report }: { report: EmployeeMetric[] }) {
  const totalAssignments = report.reduce((sum, row) => sum + row.newAssignments + row.openPicks, 0);
  const totalContracts = report.reduce((sum, row) => sum + row.contracts, 0);
  const ranked = [...report].sort((a, b) => b.contributionMargin - a.contributionMargin);
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">직원별 전환 퍼널</h2>
          <p className="mt-1 text-sm text-slate-600">신규DB는 최초 자동 배정, 오픈DB는 Pick 회차, 계약은 완료 계약 기준입니다.</p>
        </div>
        <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
          배정 {number.format(totalAssignments)}건 · 완료 계약 {number.format(totalContracts)}건
        </span>
      </div>
      {!report.length ? (
        <p className="p-5 text-sm text-slate-600">선택한 월에 신규 배정 또는 오픈DB Pick 이력이 없습니다.</p>
      ) : (
        <>
          <div className="border-b border-slate-200 p-5">
            <p className="mb-3 text-xs font-semibold text-slate-700">기여이익 순위</p>
            <RankBars rows={ranked.map((row) => ({ label: row.name, value: row.contributionMargin }))} unit="원" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-right text-sm tabular-nums">
              <caption className="sr-only">직원별 신규DB, 오픈DB Pick, 통화, 견적, 최초 접촉 시간, 완료 계약과 기여이익</caption>
              <thead className="bg-slate-100 text-xs text-slate-700">
                <tr>
                  {["직원", "신규DB", "오픈DB Pick", "통화 성공률", "견적 발송률", "평균 최초 접촉", "완료 계약", "전환율", "기여이익"].map((label) => (
                    <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.map((row) => {
                  const opportunities = row.newAssignments + row.openPicks;
                  return (
                    <tr key={row.userId} className="border-t border-slate-200 text-slate-800 hover:bg-slate-50">
                      <th scope="row" className="px-4 py-3 text-left font-semibold">
                        {row.name}
                      </th>
                      <td className="px-4 py-3">{number.format(row.newAssignments)}</td>
                      <td className="px-4 py-3">{number.format(row.openPicks)}</td>
                      <td className="px-4 py-3">{number.format(row.calls)} / {number.format(opportunities)} ({row.callRate}%)</td>
                      <td className="px-4 py-3">{number.format(row.quotes)} / {number.format(opportunities)} ({row.quoteRate}%)</td>
                      <td className="px-4 py-3">{row.firstContactMinutes === null ? "미집계" : `${number.format(row.firstContactMinutes)}분`}</td>
                      <td className="px-4 py-3">{number.format(row.contracts)}</td>
                      <td className="px-4 py-3">{row.contractRate}%</td>
                      <td className="px-4 py-3">{number.format(row.contributionMargin)}원</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="border-t border-slate-200 px-5 py-3 text-xs leading-5 text-slate-600">
        전환율 = 완료 계약 수 ÷ (신규DB + 오픈DB Pick). 취소 계약은 제외하며, 이 표의 계약은 배정 이력과 연결된 리드의 완료 계약입니다.
      </p>
    </section>
  );
}
