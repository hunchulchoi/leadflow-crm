import { Prisma } from "@prisma/client";

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

const SENSITIVE_KEY = /(?:phone|email|contact|address|resident|password|secret|token|hash|name|고객명|성명|이름|전화번호|휴대폰|이메일|주소|주민)/i;

export function redactSensitiveFields(value: unknown): JsonValue {
  if (value === null || typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(redactSensitiveFields);

  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [
        key,
        SENSITIVE_KEY.test(key) ? "[REDACTED]" : redactSensitiveFields(child),
      ]),
    );
  }

  return String(value);
}

function toAuditJson(value: unknown): Prisma.InputJsonValue | Prisma.NullTypes.JsonNull {
  const redacted = redactSensitiveFields(value);
  return redacted === null ? Prisma.JsonNull : redacted;
}

export async function appendAudit(
  tx: Prisma.TransactionClient,
  input: {
    actorId?: string;
    leadId?: string;
    entityType: string;
    entityId: string;
    action: string;
    summary: string;
    before?: unknown;
    after?: unknown;
  },
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorId: input.actorId,
      leadId: input.leadId,
      entityType: input.entityType,
      entityId: input.entityId,
      action: input.action,
      summary: input.summary,
      beforeJson: input.before === undefined ? undefined : toAuditJson(input.before),
      afterJson: input.after === undefined ? undefined : toAuditJson(input.after),
    },
  });
}
