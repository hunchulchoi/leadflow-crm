import { DailyTrendChart } from "@/components/analytics/charts";

export function DailyReport({ rows }: { rows: { date: string; leads: number; calls: number; quotes: number; contracts: number }[] }) {
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">일별 추이</h2>
      <p className="mt-1 text-sm text-slate-600">한국시간 등록일 기준. 네 지표를 같은 건수 축에 올립니다.</p>
      <div className="mt-4">
        <DailyTrendChart rows={rows} />
      </div>
      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b text-slate-600">
              <tr>
                <th className="p-2">날짜</th>
                <th className="p-2">유입</th>
                <th className="p-2">통화</th>
                <th className="p-2">견적</th>
                <th className="p-2">계약</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.date} className="border-b border-slate-100">
                  <td className="p-2">{row.date}</td>
                  <td className="p-2 tabular-nums">{row.leads}</td>
                  <td className="p-2 tabular-nums">{row.calls}</td>
                  <td className="p-2 tabular-nums">{row.quotes}</td>
                  <td className="p-2 tabular-nums">{row.contracts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
