import { prisma } from "@/lib/db";

export const DAILY_PICK_LIMIT = 5;
export const DEFAULT_OPEN_TRANSITION_POLICY = { absenceThreshold: 3, inactivityHours: 24, enabled: true };

export function openTransitionPolicyFromSetting(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return DEFAULT_OPEN_TRANSITION_POLICY;
  const raw = value as { absenceThreshold?: unknown; inactivityHours?: unknown; enabled?: unknown };
  return { absenceThreshold: typeof raw.absenceThreshold === "number" && Number.isInteger(raw.absenceThreshold) && raw.absenceThreshold > 0 && raw.absenceThreshold <= 10 ? raw.absenceThreshold : DEFAULT_OPEN_TRANSITION_POLICY.absenceThreshold, inactivityHours: typeof raw.inactivityHours === "number" && Number.isInteger(raw.inactivityHours) && raw.inactivityHours > 0 && raw.inactivityHours <= 720 ? raw.inactivityHours : DEFAULT_OPEN_TRANSITION_POLICY.inactivityHours, enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_OPEN_TRANSITION_POLICY.enabled };
}

export async function getOpenTransitionPolicy() { const setting = await prisma.systemSetting.findUnique({ where: { key: "open_pool_transition_policy" }, select: { value: true } }); return openTransitionPolicyFromSetting(setting?.value); }

export function dailyPickLimitFromSetting(value: unknown): number {
  if (!value || typeof value !== "object" || Array.isArray(value)) return DAILY_PICK_LIMIT;
  const limit = (value as { defaultRepLimit?: unknown }).defaultRepLimit;
  return typeof limit === "number" && Number.isInteger(limit) && limit > 0 ? limit : DAILY_PICK_LIMIT;
}

export async function getDailyPickLimit(): Promise<number> {
  const setting = await prisma.systemSetting.findUnique({ where: { key: "daily_pick_limit" }, select: { value: true } });
  return dailyPickLimitFromSetting(setting?.value);
}

export function pickDayRange(now = new Date()) {
  const offset = 9 * 60 * 60 * 1000;
  const day = 24 * 60 * 60 * 1000;
  const start = Math.floor((now.getTime() + offset) / day) * day - offset;
  return { gte: new Date(start), lt: new Date(start + day) };
}

export async function getPickQuota(actor: { id: string }, now = new Date()) {
  const [used, limit] = await Promise.all([
    prisma.openPoolEvent.count({ where: { userId: actor.id, type: "PICK", occurredAt: pickDayRange(now) } }),
    getDailyPickLimit(),
  ]);
  return { limit, used, remaining: Math.max(0, limit - used) };
}
