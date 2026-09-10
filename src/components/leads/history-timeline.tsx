export type TimelineEvent = { id: string; occurredAt: Date; title: string; detail?: string | null; actorName?: string | null };

export function HistoryTimeline({ events }: { events: TimelineEvent[] }) {
  if (!events.length) return <p className="py-8 text-center text-sm text-slate-600">기록된 이력이 없습니다.</p>;
  return <ol className="space-y-0">{events.map((event) => <li key={event.id} className="relative border-l border-slate-200 pl-5 pb-6 last:pb-0"><span className="absolute -left-1.5 top-1 h-3 w-3 rounded-full border-2 border-white bg-[#465fff]" /><div className="flex flex-wrap items-baseline justify-between gap-x-3"><strong className="text-sm text-slate-900">{event.title}</strong><time className="text-xs tabular-nums text-slate-500">{event.occurredAt.toLocaleString("ko-KR")}</time></div>{event.detail && <p className="mt-1 text-sm text-slate-700">{event.detail}</p>}{event.actorName && <p className="mt-1 text-xs text-slate-500">기록자 · {event.actorName}</p>}</li>)}</ol>;
}
