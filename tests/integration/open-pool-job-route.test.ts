import { describe, expect, it } from "vitest";

import { POST } from "@/app/api/jobs/open-pool/route";

describe("open-pool scheduled job route", () => {
  it("rejects an invalid job secret and accepts the configured secret", async () => {
    process.env.OPEN_POOL_JOB_SECRET = "open-job-secret";
    const rejected = await POST(new Request("http://leadflow.test/api/jobs/open-pool", { method: "POST", headers: { authorization: "Bearer invalid" } }));
    const accepted = await POST(new Request("http://leadflow.test/api/jobs/open-pool", { method: "POST", headers: { authorization: "Bearer open-job-secret" } }));

    expect(rejected.status).toBe(401);
    expect(accepted.status).toBe(200);
    expect((await accepted.json()).openedLeadIds).toEqual(expect.any(Array));
  });
});
