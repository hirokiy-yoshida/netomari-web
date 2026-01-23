-- CreateTable
CREATE TABLE IF NOT EXISTS "Activity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "priceType" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "startDate" DATETIME,
    "endDate" DATETIME,
    "minParticipants" INTEGER,
    "maxParticipants" INTEGER,
    "images" JSONB NOT NULL,
    "tags" JSONB NOT NULL,
    "included" JSONB NOT NULL,
    "requirements" JSONB,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Activity_startDate_endDate_idx" ON "Activity"("startDate", "endDate");
