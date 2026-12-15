-- CreateTable
CREATE TABLE "site_layers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "homeId" UUID NOT NULL,
    "featureCollection" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" UUID,

    CONSTRAINT "site_layers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "site_layers_homeId_key" ON "site_layers"("homeId");

-- AddForeignKey
ALTER TABLE "site_layers" ADD CONSTRAINT "site_layers_homeId_fkey" FOREIGN KEY ("homeId") REFERENCES "homes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_layers" ADD CONSTRAINT "site_layers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
