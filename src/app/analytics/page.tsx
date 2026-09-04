import { AppShell } from "@/components/shell/app-shell";
import { CHART_COLORS } from "@/lib/tokens";

const funnel = [
  { label: "유입 DB", value: 128, color: CHART_COLORS.lead },
  { label: "유효 통화", value: 84, color: CHART_COLORS.contact },
  { label: "견적 발송", value: 49, color: CHART_COLORS.quote },
  { label: "계약 완료", value: 18, color: CHART_COLORS.contract },
  { label: "출고 완료", value: 11, color: CHART_COLORS.delivery },
];

const media = [
  ["네이버", 48, 34, 19, 8, "₩562,500"],
  ["메타", 31, 17, 10, 4, "₩675,000"],
  ["인스타그램", 22, 14, 9, 3, "₩720,000"],
  ["블로그", 15, 12, 8, 2, "계산 불가"],
  ["엔카", 12, 7, 3, 1, "₩480,000"],
] as const;

const trend = [4, 7, 5, 9, 6, 11, 8];

function TrendChart() {
  const width = 580;
  const height = 180;
  const max = 12;
  const points = trend.map((value, index) => {
    const x = 32 + (index * (width - 64)) / (trend.length - 1);
    const y = height - 28 - (value / max) * (height - 54);
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="최근 7일 계약 완료 건수 추이">
      {[0, 4, 8, 12].map((tick) => {
        const y = height - 28 - (tick / max) * (height - 54);
        return <g key={tick}><line x1="32" y1={y} x2={width - 16} y2={y} stroke="#d5dce5" strokeDasharray="3 4" /><text x="0" y={y + 4} fontSize="10" fill="#64748b">{tick}</text></g>;
      })}
      <polyline points={points} fill="none" stroke={CHART_COLORS.contract} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {trend.map((value, index) => {
        const [x, y] = points.split(" ")[index].split(",");
        return <g key={index}><circle cx={x} cy={y} r="4" fill="white" stroke={CHART_COLORS.contract} strokeWidth="2" /><text x={x} y={height - 5} textAnchor="middle" fontSize="10" fill="#64748b">{index + 1}일</text><title>{index + 1}일: 계약 {value}건</title></g>;
      })}
    </svg>
  );
}

export default function AnalyticsPage() {
  const user = { id: "demo-admin", name: "홍길동", email: "admin@leadflow.kr", role: "ADMIN" as const };
  return <AppShell user={user} currentPath="/analytics" headerTitle="통계" headerAction={<span className="text-xs px-2 py-1 border border-slate-300 bg-slate-100 text-slate-700 rounded">합성 데이터</span>}>
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div><h2 className="text-xl font-bold tracking-tight text-slate-900">통계</h2><p className="mt-1 text-sm text-slate-600">모든 비율은 고유 리드 기준이며, 행을 선택하면 원본 리드로 확인할 수 있습니다.</p></div>
        <div className="flex flex-wrap gap-2"><button className="min-h-10 rounded-lg border border-teal-700 bg-teal-700 px-3 text-sm font-medium text-white">최근 30일</button><button className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700">광고매체 전체</button><button className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700">다운로드</button></div>
      </section>

      <section aria-label="핵심 지표" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[ ["계약 완료", "18건", "계약률 14.1%", CHART_COLORS.contract], ["계약 CPA", "₩600,000", "광고비 ÷ 계약 완료", CHART_COLORS.quote], ["매출", "₩42,800,000", "취소 계약 제외", CHART_COLORS.delivery], ["오픈DB 계약", "4건", "Pick 리드 기준 12.5%", CHART_COLORS.openPool] ].map(([label, value, detail, color]) => <article key={label as string} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between text-xs font-medium text-slate-600"><span>{label}</span><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color as string }} /></div><strong className="mt-2 block text-2xl font-bold tabular-nums text-slate-900">{value}</strong><p className="mt-1 text-xs text-slate-500">{detail}</p></article>)}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div><h3 className="font-semibold text-slate-900">광고 성과 퍼널</h3><p className="mt-1 text-xs text-slate-500">최초 유입 광고매체 기준 · 고유 리드</p></div><button className="text-sm font-medium text-teal-700">리드 보기</button></div><div className="mt-6 space-y-4">{funnel.map((stage, index) => <div key={stage.label}><div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-slate-700">{stage.label}</span><span className="tabular-nums text-slate-900">{stage.value}건 <span className="text-xs text-slate-500">{index ? `(${((stage.value / funnel[0].value) * 100).toFixed(1)}%)` : "(100%)"}</span></span></div><div className="h-3 rounded-sm bg-slate-100"><div className="h-3 rounded-sm" style={{ width: `${(stage.value / funnel[0].value) * 100}%`, backgroundColor: stage.color }} /></div></div>)}</div></article>
        <article className="rounded-xl border border-slate-200 bg-white p-5"><div><h3 className="font-semibold text-slate-900">7일 계약 추이</h3><p className="mt-1 text-xs text-slate-500">계약 완료일 기준 · 일별 고유 리드</p></div><div className="mt-7"><TrendChart /></div><div className="mt-4 flex gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600"><span><b className="text-slate-900">주간 합계</b> <span className="tabular-nums">50건</span></span><span><b className="text-slate-900">일 평균</b> <span className="tabular-nums">7.1건</span></span></div></article>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="flex items-start justify-between border-b border-slate-200 px-5 py-4"><div><h3 className="font-semibold text-slate-900">매체별 성과</h3><p className="mt-1 text-xs text-slate-500">광고비 → 유입 → 유효 통화 → 견적 → 계약. CPA는 광고비가 입력된 매체만 산출합니다.</p></div><button className="text-sm font-medium text-teal-700">전체 리드 드릴다운</button></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-100 text-xs text-slate-600"><tr>{["광고매체", "유입 DB", "유효 통화", "견적", "계약", "계약률", "계약 CPA"].map((label) => <th className="px-5 py-3 font-semibold" key={label}>{label}</th>)}</tr></thead><tbody>{media.map(([name, leads, calls, quotes, contracts, cpa]) => <tr key={name} className="border-t border-slate-100 hover:bg-teal-50/40"><td className="px-5 py-3 font-medium text-teal-700">{name}</td><td className="px-5 py-3 tabular-nums">{leads}</td><td className="px-5 py-3 tabular-nums">{calls}</td><td className="px-5 py-3 tabular-nums">{quotes}</td><td className="px-5 py-3 tabular-nums font-semibold">{contracts}</td><td className="px-5 py-3 tabular-nums">{((contracts / leads) * 100).toFixed(1)}%</td><td className={`px-5 py-3 tabular-nums ${cpa === "계산 불가" ? "text-amber-800" : ""}`}>{cpa}</td></tr>)}</tbody></table></div></section>

      <section className="rounded-xl border border-slate-300 border-dashed bg-slate-50 p-5"><h3 className="font-semibold text-slate-900">지표 계산 기준</h3><div className="mt-3 grid gap-3 text-sm text-slate-700 md:grid-cols-3"><p><b>광고 성과</b><br /><span className="text-slate-600">최초 유입 매체에 귀속합니다.</span></p><p><b>계약률</b><br /><span className="text-slate-600">계약 완료 고유 리드 ÷ 유입 고유 리드입니다.</span></p><p><b>계약 CPA</b><br /><span className="text-slate-600">광고비 ÷ 계약 완료 건수이며, 누락 시 계산 불가로 표시합니다.</span></p></div></section>
    </div>
  </AppShell>;
}
