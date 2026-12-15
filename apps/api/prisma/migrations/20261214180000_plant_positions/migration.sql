-- AlterTable
ALTER TABLE "beds" ADD COLUMN "layoutUpdatedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "plantings" ADD COLUMN "positions" geometry(MultiPoint, 4326);
