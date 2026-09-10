import { LeadStatus, OpenPoolEventType } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function getOpenPoolOperationsSummary() {
  const [events, currentlyOpen] = await Promise.all([
    prisma.openPoolEvent.findMany({
      select: { leadId: true, type: true },
    }),
    prisma.lead.count({ where: { status: LeadStatus.OPEN_POOL } }),
  ]);

  const openedLeadIds = new Set(
    events.filter((event) => event.type !== OpenPoolEventType.PICK).map((event) => event.leadId),
  );
  const pickedLeadIds = new Set(
    events.filter((event) => event.type === OpenPoolEventType.PICK).map((event) => event.leadId),
  );

  return {
    opened: openedLeadIds.size,
    picked: pickedLeadIds.size,
    currentlyOpen,
    autoOpened: events.filter((event) => event.type === OpenPoolEventType.AUTO_OPEN).length,
    manuallyOpened: events.filter((event) => event.type === OpenPoolEventType.MANUAL_OPEN).length,
    reopened: events.filter((event) => event.type === OpenPoolEventType.REOPEN).length,
    pickRate: openedLeadIds.size ? Number(((pickedLeadIds.size / openedLeadIds.size) * 100).toFixed(1)) : null,
  };
}
