import { Prisma, Role } from "@prisma/client";

import type { SessionUser } from "@/features/auth/permissions";
import { hashPassword } from "@/features/auth/session";
import { appendAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";

type NewUser = { email: string; name: string; password: string; role: Role };
type UserChanges = { isActive?: boolean; isWorking?: boolean; password?: string; role?: Role };

export class UserManagementError extends Error {}

export async function createManagedUser(input: NewUser, actor: SessionUser) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email: input.email.toLowerCase(), name: input.name, passwordHash: await hashPassword(input.password), role: input.role, createdById: actor.id, updatedById: actor.id },
      select: { id: true, email: true, name: true, role: true, isActive: true, isWorking: true, sessionVersion: true },
    });
    await appendAudit(tx, { actorId: actor.id, entityType: "User", entityId: user.id, action: "CREATE", summary: "사용자 계정 생성", after: { email: user.email, role: user.role, isActive: user.isActive, isWorking: user.isWorking } });
    return user;
  });
}

export async function updateManagedUser(userId: string, input: UserChanges, actor: SessionUser) {
  return prisma.$transaction(async (tx) => {
    const before = await tx.user.findUnique({ where: { id: userId } });
    if (!before) throw new UserManagementError("사용자를 찾을 수 없습니다.");
    if (before.id === actor.id && (input.isActive === false || input.role && input.role !== Role.ADMIN)) {
      throw new UserManagementError("현재 관리자 계정의 접근 권한은 여기서 해제할 수 없습니다.");
    }

    const shouldRevoke = input.password !== undefined || input.isActive !== undefined && input.isActive !== before.isActive || input.role !== undefined && input.role !== before.role;
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.isWorking !== undefined ? { isWorking: input.isWorking } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
        ...(input.password !== undefined ? { passwordHash: await hashPassword(input.password) } : {}),
        ...(shouldRevoke ? { sessionVersion: { increment: 1 } } : {}),
        updatedById: actor.id,
      },
      select: { id: true, email: true, name: true, role: true, isActive: true, isWorking: true, sessionVersion: true },
    });
    await appendAudit(tx, {
      actorId: actor.id,
      entityType: "User",
      entityId: user.id,
      action: "UPDATE",
      summary: shouldRevoke ? "사용자 계정 변경 및 세션 무효화" : "사용자 자동배정 상태 변경",
      before: { role: before.role, isActive: before.isActive, isWorking: before.isWorking, sessionVersion: before.sessionVersion },
      after: { role: user.role, isActive: user.isActive, isWorking: user.isWorking, sessionVersion: user.sessionVersion },
    });
    return user;
  });
}

export function isUniqueEmailError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
