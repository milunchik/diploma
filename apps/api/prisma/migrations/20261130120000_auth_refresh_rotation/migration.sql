ALTER TABLE "session" ADD COLUMN "familyId" TEXT;
ALTER TABLE "session" ADD COLUMN "reuseDetectedAt" TIMESTAMP(3);

UPDATE "session" SET "familyId" = md5(random()::text || clock_timestamp()::text)
WHERE "familyId" IS NULL;

ALTER TABLE "session" ALTER COLUMN "familyId" SET NOT NULL;
CREATE INDEX "session_familyId_revokedAt_idx" ON "session"("familyId", "revokedAt");
