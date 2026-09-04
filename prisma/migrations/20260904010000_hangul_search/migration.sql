CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE "LeadContact"
  ADD COLUMN "nameSearch" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "nameChoseong" TEXT NOT NULL DEFAULT '';

ALTER TABLE "LeadVehicle"
  ADD COLUMN "carModelSearch" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "carModelChoseong" TEXT NOT NULL DEFAULT '';

-- Customer names and vehicle models are searchable plaintext business fields.
CREATE INDEX "LeadContact_nameSearch_trgm_idx"
  ON "LeadContact" USING GIN ("nameSearch" gin_trgm_ops);
CREATE INDEX "LeadContact_nameChoseong_trgm_idx"
  ON "LeadContact" USING GIN ("nameChoseong" gin_trgm_ops);
CREATE INDEX "LeadVehicle_carModelSearch_trgm_idx"
  ON "LeadVehicle" USING GIN ("carModelSearch" gin_trgm_ops);
CREATE INDEX "LeadVehicle_carModelChoseong_trgm_idx"
  ON "LeadVehicle" USING GIN ("carModelChoseong" gin_trgm_ops);

-- encryptedPhone and phoneHash deliberately receive no trigram index.
