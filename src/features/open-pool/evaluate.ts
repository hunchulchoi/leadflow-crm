export type OpenReason = "THIRD_ABSENCE" | "INACTIVITY";

export function evaluateOpenEligibility(
  lead: { status: string; absenceCount: number; lastContactAt: Date | null },
  policy: { absenceThreshold: number; inactivityHours: number; enabled: boolean },
  now: Date,
): OpenReason | null {
  if (!policy.enabled || ["CONTRACTED", "DELIVERED", "CANCELLED", "OPEN_POOL"].includes(lead.status)) return null;
  if (lead.absenceCount >= policy.absenceThreshold) return "THIRD_ABSENCE";
  if (lead.lastContactAt && now.getTime() - lead.lastContactAt.getTime() >= policy.inactivityHours * 60 * 60 * 1000) return "INACTIVITY";
  return null;
}
