import { describe, expect, it } from "vitest";
import { buildEmployeeMetrics } from "@/features/analytics/metrics";
describe("employee metrics",()=>{it("separates automatic assignments from open picks",()=>{expect(buildEmployeeMetrics([{userId:"u",name:"영업",assignmentType:"AUTO",completedContracts:[{contributionMargin:100}]},{userId:"u",name:"영업",assignmentType:"OPEN_PICK",completedContracts:[]}])[0]).toMatchObject({newAssignments:1,openPicks:1,contracts:1,contributionMargin:100,contractRate:50});});});
