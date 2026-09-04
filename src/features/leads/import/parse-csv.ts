export type CsvMapping = {
  customerName: string;
  phone: string;
  carModel: string;
  media: string;
  externalId?: string;
};

type PreviewRow = { row: number; customerName: string; phone: string; carModel: string; media: string; externalId?: string };
type PreviewError = { row?: number; message: string };

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"' && line[index + 1] === '"' && quoted) { value += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { cells.push(value.trim()); value = ""; }
    else value += char;
  }
  cells.push(value.trim());
  return cells;
}

function unsafeCell(value: string): boolean {
  return /^[=+\-@]/.test(value.trim());
}

export function previewCsv(content: string, mapping: CsvMapping): { validRows: PreviewRow[]; errors: PreviewError[]; duplicateExternalIds: string[] } {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return { validRows: [], errors: [{ message: "CSV 파일이 비어 있습니다." }], duplicateExternalIds: [] };
  const headers = parseCsvLine(lines[0]);
  const required = [mapping.customerName, mapping.phone, mapping.carModel, mapping.media];
  const errors: PreviewError[] = required.filter((header) => !headers.includes(header)).map((header) => ({ message: `필수 열 '${header}'을(를) 찾을 수 없습니다.` }));
  if (errors.length) return { validRows: [], errors, duplicateExternalIds: [] };

  const indexOf = (header: string | undefined) => header ? headers.indexOf(header) : -1;
  const rows: PreviewRow[] = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const row = lineIndex + 1;
    const cells = parseCsvLine(lines[lineIndex]);
    if (cells.some(unsafeCell)) { errors.push({ row, message: "수식으로 시작하는 값은 가져올 수 없습니다." }); continue; }
    const get = (header: string) => cells[indexOf(header)]?.trim() ?? "";
    const record = { row, customerName: get(mapping.customerName), phone: get(mapping.phone), carModel: get(mapping.carModel), media: get(mapping.media), externalId: mapping.externalId ? get(mapping.externalId) || undefined : undefined };
    if (!record.customerName || !record.phone || !record.carModel || !record.media) { errors.push({ row, message: "필수 값이 비어 있습니다." }); continue; }
    rows.push(record);
  }
  const occurrences = new Map<string, number>();
  rows.forEach((row) => { if (row.externalId) occurrences.set(row.externalId, (occurrences.get(row.externalId) ?? 0) + 1); });
  return { validRows: rows, errors, duplicateExternalIds: [...occurrences].filter(([, count]) => count > 1).map(([id]) => id) };
}
