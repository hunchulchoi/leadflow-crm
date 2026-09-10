import { describe,expect,it } from "vitest";import{buildDailyMetrics}from"@/features/analytics/daily-metrics";
describe("daily metrics",()=>{it("groups leads by Seoul calendar day",()=>{expect(buildDailyMetrics([{createdAt:new Date("2026-09-01T15:30:00Z"),called:true,quoted:false,converted:true}])).toEqual([{date:"2026-09-02",leads:1,calls:1,quotes:0,contracts:1}]);});});
