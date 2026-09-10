import { LeadStatus, OpenPoolEventType } from "@prisma/client";

import { prisma } from "@/lib/db";

function monthRange(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(`${month}-01T00:00:00+09:00`);
  const nextMonth = monthNumber === 12 ? `${year + 1}-01` : `${year}-${String(monthNumber + 1).padStart(2, "0")}`;
  return { start, end: new Date(`${nextMonth}-01T00:00:00+09:00`) };
}

export async function getOpenPoolReport(month: string) {
  const { start, end } = monthRange(month);
  const [events, currentlyOpen] = await Promise.all([
    prisma.openPoolEvent.findMany({
      where: { occurredAt: { gte: start, lt: end } },
      select: { id: true, leadId: true, type: true, user: { select: { name: true } } },
    }),
    prisma.lead.count({ where: { status: LeadStatus.OPEN_POOL } }),
  ]);
  const openedLeadIds = new Set(events.filter((event) => event.type !== OpenPoolEventType.PICK).map((event) => event.leadId));
  const pickedLeadIds = new Set(events.filter((event) => event.type === OpenPoolEventType.PICK).map((event) => event.leadId));
  const pickers = new Map<string, number>();
  for (const event of events.filter((event) => event.type === OpenPoolEventType.PICK)) {
    const name = event.user?.name ?? "담당자 미기록";
    pickers.set(name, (pickers.get(name) ?? 0) + 1);
  }
  return {
    opened: openedLeadIds.size,
    autoOpened: events.filter((event) => event.type === OpenPoolEventType.AUTO_OPEN).length,
    manuallyOpened: events.filter((event) => event.type === OpenPoolEventType.MANUAL_OPEN).length,
    reopened: events.filter((event) => event.type === OpenPoolEventType.REOPEN).length,
    picked: pickedLeadIds.size,
    currentlyOpen,
    pickRate: openedLeadIds.size ? Number(((pickedLeadIds.size / openedLeadIds.size) * 100).toFixed(1)) : null,
    pickers: [...pickers.entries()].map(([name, picks]) => ({ name, picks })).sort((a, b) => b.picks - a.picks || a.name.localeCompare(b.name)),
  };
}
