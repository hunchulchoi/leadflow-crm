import { prisma } from "@/lib/db";

export const DAILY_PICK_LIMIT = 5;

export function pickDayRange(now = new Date()) {
  const offset = 9 * 60 * 60 * 1000;
  const day = 24 * 60 * 60 * 1000;
  const start = Math.floor((now.getTime() + offset) / day) * day - offset;
  return { gte: new Date(start), lt: new Date(start + day) };
}

export async function getPickQuota(actor: { id: string }, now = new Date()) {
  const used = await prisma.openPoolEvent.count({ where: { userId: actor.id, type: "PICK", occurredAt: pickDayRange(now) } });
  return { limit: DAILY_PICK_LIMIT, used, remaining: Math.max(0, DAILY_PICK_LIMIT - used) };
}
