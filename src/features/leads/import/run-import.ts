import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { createLead } from "@/features/leads/create-lead";
import { prisma } from "@/lib/db";
import { appendAudit } from "@/lib/audit";

import { previewCsv, type CsvMapping } from "./parse-csv";

export type ObjectStorage = { putText(key: string, body: string, contentType?: string): Promise<void> };

export function minioStorage(): ObjectStorage {
  const endpoint = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) throw new Error("S3 storage is not configured");
  const client = new S3Client({ endpoint, region: process.env.S3_REGION ?? "us-east-1", forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false", credentials: { accessKeyId, secretAccessKey } });
  return { putText: async (key, body, contentType = "text/plain; charset=utf-8") => { await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType })); } };
}

function safeFileName(value: string) { return value.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "upload.csv"; }

export async function runCsvImport(input: { fileName: string; content: string; mapping: CsvMapping; actor: { id: string }; storage: ObjectStorage }) {
  const preview = previewCsv(input.content, input.mapping);
  const job = await prisma.importJob.create({ data: { fileName: input.fileName, status: "RUNNING", mapping: input.mapping, actorId: input.actor.id, createdById: input.actor.id, updatedById: input.actor.id } });
  const prefix = `imports/${job.id}`;
  const originalKey = `${prefix}/original-${safeFileName(input.fileName)}`;
  const errors = [...preview.errors];
  try {
    await input.storage.putText(originalKey, input.content, "text/csv; charset=utf-8");
    let importedCount = 0;
    for (const row of preview.validRows) {
      try {
        await createLead({ customerName: row.customerName, phone: row.phone, vehicle: { carModel: row.carModel }, source: { media: row.media, externalId: row.externalId } }, input.actor);
        importedCount += 1;
      } catch { errors.push({ row: row.row, message: "리드를 등록하지 못했습니다." }); }
    }
    const errorKey = `${prefix}/errors.json`;
    await input.storage.putText(errorKey, JSON.stringify({ errors, duplicateExternalIds: preview.duplicateExternalIds }, null, 2), "application/json; charset=utf-8");
    const result = { importedCount, errorCount: errors.length, originalKey, errorKey, duplicateExternalIds: preview.duplicateExternalIds };
    await prisma.$transaction(async (tx) => {
      await tx.importJob.update({ where: { id: job.id }, data: { status: "COMPLETED", result, updatedById: input.actor.id } });
      await appendAudit(tx, { actorId: input.actor.id, entityType: "ImportJob", entityId: job.id, action: "COMPLETE", summary: "CSV 리드 일괄 등록 완료", after: result });
    });
    return { jobId: job.id, ...result };
  } catch (error) {
    await prisma.importJob.update({ where: { id: job.id }, data: { status: "FAILED", errorSummary: error instanceof Error ? error.message.slice(0, 1000) : "CSV import failed", updatedById: input.actor.id } });
    throw error;
  }
}
