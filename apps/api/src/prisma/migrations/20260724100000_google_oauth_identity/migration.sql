-- Pivot User identity from phone/OTP to Google OAuth (email + googleId).
DROP INDEX "users_phone_key";

ALTER TABLE "users"
  DROP COLUMN "phone",
  ADD COLUMN "email" TEXT,
  ADD COLUMN "googleId" TEXT;

-- Table is empty in every environment this migration has shipped to; safe to
-- promote straight to NOT NULL without a backfill step.
ALTER TABLE "users"
  ALTER COLUMN "email" SET NOT NULL,
  ALTER COLUMN "googleId" SET NOT NULL;

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_googleId_key" ON "users"("googleId");
