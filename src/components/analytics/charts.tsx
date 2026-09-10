import { CHART_COLORS } from "@/lib/tokens";

export type FunnelStage = { label: string; count: number; color: string };
export type DailyPoint = { date: string; leads: number; calls: number; quotes: number; contracts: number };
export type MediaBar = { media: string; leads: number; contracts: number; color?: string };
export type RankRow = { label: string; value: number };

const SERIES = [
  { key: "leads" as const, label: "유입", color: CHART_COLORS.lead },
  { key: "calls" as const, label: "통화", color: CHART_COLORS.contact },
  { key: "quotes" as const, label: "견적", color: CHART_COLORS.quote },
  { key: "contracts" as const, label: "계약", color: CHART_COLORS.contract },
];

export function ConversionFunnel({ stages }: { stages: FunnelStage[] }) {
  const max = Math.max(1, stages[0]?.count ?? 0);
  return (
    <div className="space-y-2" role="img" aria-label={stages.map((stage) => `${stage.label} ${stage.count}건`).join(", ")}>
      {stages.map((stage, index) => {
        const width = 42 + (stage.count / max) * 58;
        const rate = max ? ((stage.count / max) * 100).toFixed(1) : "0.0";
        return (
          <div key={stage.label} className="grid grid-cols-[7.5rem_1fr_6.5rem] items-center gap-3">
            <p className="text-sm font-medium text-slate-800">{stage.label}</p>
            <div className="relative h-11 bg-slate-100">
              <div
                className="flex h-full items-center justify-end px-3 text-sm font-semibold tabular-nums text-white"
                style={{
                  width: `${width}%`,
                  backgroundColor: stage.color,
                  clipPath: index === stages.length - 1 ? undefined : "polygon(0 0, 100% 8%, 100% 92%, 0 100%)",
                }}
              >
                {stage.count}건
              </div>
            </div>
            <p className="text-right text-sm tabular-nums text-slate-700">{rate}%</p>
          </div>
        );
      })}
    </div>
  );
}

export function DailyTrendChart({ rows }: { rows: DailyPoint[] }) {
  if (!rows.length) return <p className="text-sm text-slate-600">선택한 월에 등록된 리드가 없습니다.</p>;
  const width = 720;
  const height = 220;
  const pad = { top: 16, right: 12, bottom: 28, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...rows.flatMap((row) => [row.leads, row.calls, row.quotes, row.contracts]));
  const x = (index: number) => pad.left + (rows.length === 1 ? innerW / 2 : (index / (rows.length - 1)) * innerW);
  const y = (value: number) => pad.top + innerH - (value / max) * innerH;
  const ticks = [0, Math.round(max / 2), max];
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="일별 유입·통화·견적·계약 추이">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#D5DCE5" strokeWidth="1" />
            <text x={pad.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-slate-500" fontSize="11">
              {tick}
            </text>
          </g>
        ))}
        {SERIES.map((series) => {
          const points = rows.map((row, index) => `${x(index)},${y(row[series.key])}`).join(" ");
          return <polyline key={series.key} fill="none" stroke={series.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={points} />;
        })}
        {rows.map((row, index) => {
          const show = index === 0 || index === rows.length - 1 || index % Math.ceil(rows.length / 6) === 0;
          if (!show) return null;
          return (
            <text key={row.date} x={x(index)} y={height - 8} textAnchor="middle" className="fill-slate-600" fontSize="11">
              {row.date.slice(5)}
            </text>
          );
        })}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
        {SERIES.map((series) => (
          <li key={series.key} className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4" style={{ backgroundColor: series.color }} aria-hidden="true" />
            {series.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MediaComparison({ rows }: { rows: MediaBar[] }) {
  const max = Math.max(1, ...rows.map((row) => row.leads));
  return (
    <div className="space-y-3" role="img" aria-label="매체별 유입과 완료 계약 비교">
      {rows.map((row) => (
        <div key={row.media} className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3 text-sm">
          <p className="truncate font-medium text-slate-800">{row.media}</p>
          <div className="relative h-8 bg-slate-100">
            <div className="absolute inset-y-0 left-0 bg-slate-400/80" style={{ width: `${(row.leads / max) * 100}%` }} />
            <div className="absolute inset-y-1 left-0 bg-emerald-700" style={{ width: `${(row.contracts / max) * 100}%` }} />
          </div>
          <p className="text-right tabular-nums text-slate-700">
            {row.leads}/{row.contracts}
          </p>
        </div>
      ))}
      <p className="text-xs text-slate-600">회색 막대는 유입, 초록 막대는 완료 계약입니다. 단위는 고유 리드 수입니다.</p>
    </div>
  );
}

export function RankBars({ rows, unit = "건" }: { rows: RankRow[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[6rem_1fr_4rem] items-center gap-3 text-sm">
          <p className="truncate font-medium text-slate-800">{row.label}</p>
          <div className="h-7 bg-slate-100">
            <div className="h-full bg-[#3641c9]" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
          <p className="text-right tabular-nums text-slate-700">
            {row.value.toLocaleString("ko-KR")}
            {unit}
          </p>
        </div>
      ))}
    </div>
  );
}
