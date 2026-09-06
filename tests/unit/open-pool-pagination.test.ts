import { expect, it } from "vitest";
import { openPoolPagination } from "@/features/open-pool/pagination";

it("clamps invalid and out-of-range page input to available pages", () => {
  expect(openPoolPagination("2", 101)).toEqual({ page: 2, pages: 2, skip: 100, take: 100 });
  expect(openPoolPagination("99999999999999999", 101).page).toBe(2);
  for (const input of [undefined, "-1", "1.5", "oops", "Infinity"]) {
    expect(openPoolPagination(input, 101).page).toBe(1);
  }
  expect(openPoolPagination("2", 0)).toEqual({ page: 1, pages: 1, skip: 0, take: 100 });
});
