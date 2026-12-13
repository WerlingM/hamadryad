-- CreateEnum
CREATE TYPE "PlantingStatus" AS ENUM ('PLANNED', 'PLANTED', 'REMOVED');

-- CreateTable
CREATE TABLE "plantings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "bedId" UUID NOT NULL,
    "speciesId" UUID NOT NULL,
    "nickname" TEXT,
    "datePurchased" DATE,
    "datePlanted" DATE,
    "source" TEXT,
    "pricePaidCents" INTEGER,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "status" "PlantingStatus" NOT NULL DEFAULT 'PLANTED',
    "maintenanceNotes" TEXT,
    "externalLinks" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plantings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "planting_comments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "plantingId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "planting_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "planting_photos" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "plantingId" UUID NOT NULL,
    "uploadedById" UUID NOT NULL,
    "storagePath" TEXT NOT NULL,
    "caption" TEXT,
    "takenAt" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "planting_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plantings_bedId_idx" ON "plantings"("bedId");

-- CreateIndex
CREATE INDEX "plantings_speciesId_idx" ON "plantings"("speciesId");

-- CreateIndex
CREATE INDEX "planting_comments_plantingId_createdAt_idx" ON "planting_comments"("plantingId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "planting_photos_storagePath_key" ON "planting_photos"("storagePath");

-- CreateIndex
CREATE INDEX "planting_photos_plantingId_createdAt_idx" ON "planting_photos"("plantingId", "createdAt");

-- AddForeignKey
ALTER TABLE "plantings" ADD CONSTRAINT "plantings_bedId_fkey" FOREIGN KEY ("bedId") REFERENCES "beds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plantings" ADD CONSTRAINT "plantings_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "catalog_species"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planting_comments" ADD CONSTRAINT "planting_comments_plantingId_fkey" FOREIGN KEY ("plantingId") REFERENCES "plantings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planting_comments" ADD CONSTRAINT "planting_comments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planting_photos" ADD CONSTRAINT "planting_photos_plantingId_fkey" FOREIGN KEY ("plantingId") REFERENCES "plantings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "planting_photos" ADD CONSTRAINT "planting_photos_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
