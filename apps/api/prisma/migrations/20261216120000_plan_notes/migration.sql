-- CreateTable
CREATE TABLE "plan_notes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "homeId" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "anchorLng" DOUBLE PRECISION NOT NULL,
    "anchorLat" DOUBLE PRECISION NOT NULL,
    "labelLng" DOUBLE PRECISION NOT NULL,
    "labelLat" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plan_notes_homeId_idx" ON "plan_notes"("homeId");

-- AddForeignKey
ALTER TABLE "plan_notes" ADD CONSTRAINT "plan_notes_homeId_fkey" FOREIGN KEY ("homeId") REFERENCES "homes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

