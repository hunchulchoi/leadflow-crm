import { describe, expect, it, vi } from "vitest";
const { findMany, count } = vi.hoisted(() => ({ findMany: vi.fn().mockResolvedValue([]), count: vi.fn().mockResolvedValue(0) }));
vi.mock("@/lib/db", () => ({ prisma: { contract: { findMany, count } } }));
import { listContracts } from "@/features/contracts/query";
describe("contract list query", () => { it("always scopes a sales rep to their own contracts", async () => { await listContracts({ status: "COMPLETED", page: "2" }, { id: "rep-1", role: "SALES_REP" }); expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ contractOwnerId: "rep-1", status: "COMPLETED" }), skip: 30, take: 30 })); }); });
