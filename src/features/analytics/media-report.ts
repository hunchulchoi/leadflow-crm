import { prisma } from "@/lib/db";
import { buildMediaMetrics } from "./metrics";
import { buildDailyMetrics } from "./daily-metrics";

export async function getMediaReport(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Invalid report month");
  const [year, number] = month.split("-").map(Number);
  const start = new Date(`${month}-01T00:00:00+09:00`);
  const nextMonth = number === 12 ? `${year + 1}-01` : `${year}-${String(number + 1).padStart(2, "0")}`;
  const [leads, spend] = await prisma.$transaction([
    prisma.lead.findMany({ where: { createdAt: { gte: start, lt: new Date(`${nextMonth}-01T00:00:00+09:00`) } }, orderBy: { id: "asc" }, select: {
      id: true, createdAt: true, sources: { where: { isFirstTouch: true }, orderBy: { createdAt: "asc" }, take: 1, select: { media: true } },
      consultationEvents: { select: { type: true } }, contracts: { select: { status: true, revenue: true, contributionMargin: true } },
    } }),
    prisma.adSpend.findMany({ where: { yearMonth: month }, select: { media: true, amount: true } }),
  ], { isolationLevel: "RepeatableRead" });
  const spendByMedia: Record<string, number> = Object.create(null);
  for (const row of spend) spendByMedia[row.media] = (spendByMedia[row.media] ?? 0) + row.amount;
  const entries = leads.map((lead) => ({ media: lead.sources[0]?.media ?? "유입 미입력", leadId: lead.id,
    called: lead.consultationEvents.some((event) => event.type === "CALL_SUCCESS"), quoted: lead.consultationEvents.some((event) => event.type === "QUOTE_SENT"),
    completedContracts: lead.contracts.filter((contract) => contract.status === "COMPLETED"), cancelledContracts: lead.contracts.filter((contract) => contract.status === "CANCELLED").length,
  }));
  const rows = buildMediaMetrics(entries, spendByMedia).map((row) => {
    const converted = entries.filter((entry) => entry.media === row.media && entry.completedContracts.length > 0).length;
    return { ...row, converted, contractRate: row.leads ? Math.round(converted / row.leads * 1000) / 10 : 0 };
  });
  const daily = buildDailyMetrics(leads.map((lead) => ({ createdAt: lead.createdAt, called: lead.consultationEvents.some((event) => event.type === "CALL_SUCCESS"), quoted: lead.consultationEvents.some((event) => event.type === "QUOTE_SENT"), converted: lead.contracts.some((contract) => contract.status === "COMPLETED") })));
  return { rows, daily, leads: entries.map((entry) => ({ id: entry.leadId, media: entry.media, called: entry.called, quoted: entry.quoted, converted: entry.completedContracts.length > 0 })) };
}
