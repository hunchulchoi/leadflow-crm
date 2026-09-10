import { afterAll, describe, expect, it } from "vitest";
import { Role } from "@prisma/client";

import { runCsvImport, type ObjectStorage } from "@/features/leads/import/run-import";
import { prisma } from "@/lib/db";

const prefix = `csv_import_${Date.now()}`;
const actorId = `${prefix}_actor`;
const stored: Array<{ key: string; body: string }> = [];
const storage: ObjectStorage = { putText: async (key, body) => { stored.push({ key, body }); } };

describe("CSV lead import", () => {
  afterAll(async () => {
    await prisma.lead.deleteMany({ where: { createdById: actorId } });
    await prisma.importJob.deleteMany({ where: { actorId } });
    await prisma.user.deleteMany({ where: { id: actorId } });
    await prisma.$disconnect();
  });

  it("stores the original and row-error report while importing only valid rows", async () => {
    process.env.CONTACT_ENCRYPTION_KEY = Buffer.alloc(32, 51).toString("base64");
    process.env.CONTACT_HASH_KEY = Buffer.alloc(32, 52).toString("base64");
    await prisma.user.create({ data: { id: actorId, email: `${prefix}@example.test`, name: "CSV 관리자", passwordHash: "unused", role: Role.ADMIN } });
    const content = "고객명,연락처,차량,매체,외부ID\n홍길동,010-1234-5678,그랜저,네이버,N-1\n잘못된행,,카니발,메타,N-2";
    const result = await runCsvImport({ fileName: "leads.csv", content, mapping: { customerName: "고객명", phone: "연락처", carModel: "차량", media: "매체", externalId: "외부ID" }, actor: { id: actorId }, storage });

    expect(result.importedCount).toBe(1);
    expect(result.errorCount).toBe(1);
    expect(stored).toHaveLength(2);
    expect(stored[0].body).toBe(content);
    const job = await prisma.importJob.findUniqueOrThrow({ where: { id: result.jobId } });
    expect(job.status).toBe("COMPLETED");
    expect(job.result).toMatchObject({ importedCount: 1, errorCount: 1 });
  });
});
