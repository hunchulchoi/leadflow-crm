import { describe, expect, it } from "vitest";

import { previewCsv } from "@/features/leads/import/parse-csv";

describe("lead CSV preview", () => {
  const mapping = { customerName: "고객명", phone: "연락처", carModel: "차량", media: "매체", externalId: "외부ID" };

  it("parses mapped rows and identifies duplicate external IDs without dropping them", () => {
    const result = previewCsv("고객명,연락처,차량,매체,외부ID\n홍길동,010-1234-5678,그랜저,네이버,N-1\n김고객,010-1111-2222,카니발,메타,N-1", mapping);
    expect(result.validRows).toHaveLength(2);
    expect(result.duplicateExternalIds).toEqual(["N-1"]);
  });

  it("rejects missing required columns, malformed rows, and spreadsheet formulas", () => {
    const missingColumn = previewCsv("고객명,연락처,매체\n홍길동,010-1234-5678,네이버", mapping);
    expect(missingColumn.errors).toContainEqual(expect.objectContaining({ message: expect.stringContaining("차량") }));

    const malformedRows = previewCsv("고객명,연락처,차량,매체,외부ID\n=홍길동,010-1234-5678,그랜저,네이버,N-1\n김고객,,카니발,메타,N-2", mapping);
    expect(malformedRows.errors).toContainEqual(expect.objectContaining({ row: 2, message: expect.stringContaining("수식") }));
    expect(malformedRows.errors).toContainEqual(expect.objectContaining({ row: 3, message: expect.stringContaining("필수 값") }));
  });
});
