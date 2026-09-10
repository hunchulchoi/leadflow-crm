import { describe,expect,it } from "vitest"; import { toCsv } from "@/features/analytics/csv-export";
describe("CSV export",()=>{it("escapes formula cells and RFC4180 delimiters",()=>{expect(toCsv([["매체","금액"],["=SUM(1,1)","1,000"]])).toBe('매체,금액\r\n"\'=SUM(1,1)","1,000"\r\n');});});
