export type MediaLeadMetricInput = {
  media: string;
  leadId: string;
  called: boolean;
  quoted: boolean;
  completedContracts: { revenue: number | null; contributionMargin: number | null }[];
  cancelledContracts: number;
};

export type MediaMetric = {
  media: string;
  leads: number;
  calls: number;
  quotes: number;
  contracts: number;
  contractRate: number;
  cpa: number | null;
  revenue: number;
  contributionMargin: number;
  cancelledContracts: number;
  spend: number | null;
  costPerLead: number | null;
  costPerCall: number | null;
  costPerQuote: number | null;
};

export function buildMediaMetrics(rows: MediaLeadMetricInput[], spendByMedia: Record<string, number>): MediaMetric[] {
  const grouped = new Map<string, MediaMetric>();
  for (const row of rows) {
    const metric = grouped.get(row.media) ?? { media: row.media, leads: 0, calls: 0, quotes: 0, contracts: 0, contractRate: 0, cpa: null, revenue: 0, contributionMargin: 0, cancelledContracts: 0, spend: null, costPerLead: null, costPerCall: null, costPerQuote: null };
    metric.leads += 1;
    metric.calls += Number(row.called);
    metric.quotes += Number(row.quoted);
    metric.contracts += row.completedContracts.length;
    metric.cancelledContracts += row.cancelledContracts;
    for (const contract of row.completedContracts) {
      metric.revenue += contract.revenue ?? 0;
      metric.contributionMargin += contract.contributionMargin ?? 0;
    }
    grouped.set(row.media, metric);
  }
  return [...grouped.values()].map((metric) => {
    const spend = spendByMedia[metric.media];
    return {
      ...metric,
      contractRate: metric.leads ? Number(((metric.contracts / metric.leads) * 100).toFixed(1)) : 0,
      spend: spend ?? null,
      costPerLead: spend === undefined || !metric.leads ? null : Math.round(spend / metric.leads),
      costPerCall: spend === undefined || !metric.calls ? null : Math.round(spend / metric.calls),
      costPerQuote: spend === undefined || !metric.quotes ? null : Math.round(spend / metric.quotes),
      cpa: spend === undefined || !metric.contracts ? null : Math.round(spend / metric.contracts),
    };
  }).sort((left, right) => right.contracts - left.contracts || left.media.localeCompare(right.media));
}

export function buildEmployeeMetrics(rows: { userId: string; name: string; assignmentType: "AUTO" | "OPEN_PICK"; assignedAt?: Date; completedContracts: { contributionMargin: number | null }[]; consultations?: { type: string; occurredAt: Date }[] }[]) {
  const grouped = new Map<string, { userId: string; name: string; newAssignments: number; openPicks: number; calls: number; quotes: number; contracts: number; contributionMargin: number; firstContactMinutes: number[] }>();
  for (const row of rows) {
    const metric = grouped.get(row.userId) ?? { userId: row.userId, name: row.name, newAssignments: 0, openPicks: 0, calls: 0, quotes: 0, contracts: 0, contributionMargin: 0, firstContactMinutes: [] };
    if (row.assignmentType === "AUTO") metric.newAssignments += 1; else metric.openPicks += 1;
    const consultations = row.consultations ?? [];
    const firstContact = consultations.filter((event) => event.type === "CALL_SUCCESS" && (!row.assignedAt || event.occurredAt >= row.assignedAt)).sort((a, b) => a.occurredAt.getTime() - b.occurredAt.getTime())[0];
    if (firstContact) { metric.calls += 1; if (row.assignedAt) metric.firstContactMinutes.push(Math.max(0, Math.round((firstContact.occurredAt.getTime() - row.assignedAt.getTime()) / 60_000))); }
    if (consultations.some((event) => event.type === "QUOTE_SENT" && (!row.assignedAt || event.occurredAt >= row.assignedAt))) metric.quotes += 1;
    metric.contracts += row.completedContracts.length;
    for (const contract of row.completedContracts) metric.contributionMargin += contract.contributionMargin ?? 0;
    grouped.set(row.userId, metric);
  }
  return [...grouped.values()].map((metric) => {
    const opportunities = metric.newAssignments + metric.openPicks;
    const average = metric.firstContactMinutes.length ? Math.round(metric.firstContactMinutes.reduce((sum, value) => sum + value, 0) / metric.firstContactMinutes.length) : null;
    return { ...metric, firstContactMinutes: average, callRate: opportunities ? Number((metric.calls / opportunities * 100).toFixed(1)) : 0, quoteRate: opportunities ? Number((metric.quotes / opportunities * 100).toFixed(1)) : 0, contractRate: opportunities ? Number((metric.contracts / opportunities * 100).toFixed(1)) : 0 };
  }).sort((left, right) => right.contracts - left.contracts || left.name.localeCompare(right.name));
}
