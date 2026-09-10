CREATE TABLE "MarketingSource" (
    "id" TEXT NOT NULL,
    "media" TEXT NOT NULL,
    "campaign" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,

    CONSTRAINT "MarketingSource_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MarketingSource_media_campaign_key" ON "MarketingSource"("media", "campaign");
CREATE INDEX "MarketingSource_media_idx" ON "MarketingSource"("media");

-- Existing lead sources become selectable master data without losing history.
INSERT INTO "MarketingSource" ("id", "media", "campaign", "createdAt", "updatedAt")
SELECT md5("media" || E'\\000' || "campaign"), "media", "campaign", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "LeadSource"
WHERE "campaign" IS NOT NULL AND btrim("campaign") <> ''
ON CONFLICT ("media", "campaign") DO NOTHING;
