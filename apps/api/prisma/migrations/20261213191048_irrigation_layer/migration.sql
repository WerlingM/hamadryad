-- CreateTable
CREATE TABLE "irrigation_layers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "homeId" UUID NOT NULL,
    "featureCollection" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" UUID,

    CONSTRAINT "irrigation_layers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "irrigation_layers_homeId_key" ON "irrigation_layers"("homeId");

-- AddForeignKey
ALTER TABLE "irrigation_layers" ADD CONSTRAINT "irrigation_layers_homeId_fkey" FOREIGN KEY ("homeId") REFERENCES "homes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "irrigation_layers" ADD CONSTRAINT "irrigation_layers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
