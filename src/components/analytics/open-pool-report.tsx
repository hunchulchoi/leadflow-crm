import { RankBars } from "@/components/analytics/charts";

type OpenPoolReportData = {
  opened: number;
  autoOpened: number;
  manuallyOpened: number;
  reopened: number;
  picked: number;
  currentlyOpen: number;
  pickRate: number | null;
  pickers: { name: string; picks: number }[];
};

export function OpenPoolReport({ report }: { report: OpenPoolReportData }) {
  const stages = [
    { label: "공개", value: report.opened, color: "bg-amber-700" },
    { label: "Pick", value: report.picked, color: "bg-[#465fff]" },
    { label: "현재 풀", value: report.currentlyOpen, color: "bg-slate-600" },
  ];
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">오픈DB 운영 퍼널</h2>
          <p className="mt-1 text-sm text-slate-600">해당 월 공개·Pick 이력과 현재 오픈 풀 잔량을 함께 확인합니다.</p>
        </div>
        <span className="rounded bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">
          Pick 전환율 {report.pickRate === null ? "계산 불가" : `${report.pickRate}%`}
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {stages.map((stage) => (
          <div key={stage.label} className="rounded-lg border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">{stage.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
              {stage.value}
              <span className="ml-1 text-sm font-medium text-slate-500">건</span>
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full ${stage.color}`} style={{ width: `${report.opened ? Math.min(100, (stage.value / report.opened) * 100) : 0}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 border-t border-slate-200 pt-4 lg:grid-cols-[1fr_1.4fr]">
        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-slate-600">자동 공개</dt>
            <dd className="mt-1 font-semibold tabular-nums">{report.autoOpened}건</dd>
          </div>
          <div>
            <dt className="text-slate-600">수동 공개</dt>
            <dd className="mt-1 font-semibold tabular-nums">{report.manuallyOpened}건</dd>
          </div>
          <div>
            <dt className="text-slate-600">재공개</dt>
            <dd className="mt-1 font-semibold tabular-nums">{report.reopened}건</dd>
          </div>
        </dl>
        <div>
          <p className="text-xs font-semibold text-slate-700">Pick 담당자 순위</p>
          <div className="mt-2">
            {report.pickers.length ? (
              <RankBars rows={report.pickers.map((picker) => ({ label: picker.name, value: picker.picks }))} />
            ) : (
              <span className="text-sm text-slate-600">해당 월 Pick 이력이 없습니다.</span>
            )}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-600">
        오픈DB 성과는 각 Pick 회차의 담당자에게 귀속됩니다. Pick 전환율 = 해당 월 Pick 고유 리드 ÷ 해당 월 공개 고유 리드입니다.
      </p>
    </section>
  );
}
