export type AssignmentCandidate = {
  id: string;
  isActive: boolean;
  isWorking: boolean;
  dailyAssignments: number;
  lastAssignedAt: Date | null;
};

export function selectAssignee(candidates: AssignmentCandidate[]): string | null {
  const eligible = candidates.filter((candidate) => candidate.isActive && candidate.isWorking);
  eligible.sort((left, right) => {
    if (left.dailyAssignments !== right.dailyAssignments) return left.dailyAssignments - right.dailyAssignments;
    const leftTime = left.lastAssignedAt?.getTime() ?? Number.NEGATIVE_INFINITY;
    const rightTime = right.lastAssignedAt?.getTime() ?? Number.NEGATIVE_INFINITY;
    if (leftTime !== rightTime) return leftTime - rightTime;
    return left.id.localeCompare(right.id);
  });
  return eligible[0]?.id ?? null;
}
