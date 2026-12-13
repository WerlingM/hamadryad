-- CreateEnum
CREATE TYPE "SunlightExt" AS ENUM ('FULL_SUN', 'PART_SHADE', 'FULL_SHADE', 'VARIABLE');

-- CreateEnum
CREATE TYPE "MoistureExt" AS ENUM ('DRY', 'AVERAGE', 'MOIST', 'WET', 'VARIABLE');

-- CreateTable
CREATE TABLE "catalog_species" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "commonName" TEXT NOT NULL,
    "scientificName" TEXT NOT NULL,
    "description" TEXT,
    "nativeRange" TEXT,
    "sunlight" "SunlightExt" NOT NULL,
    "moisture" "MoistureExt" NOT NULL,
    "bloomMonthStart" INTEGER,
    "bloomMonthEnd" INTEGER,
    "matureHeightCm" INTEGER,
    "tags" TEXT[],
    "externalLinks" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_species_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "catalog_species_scientificName_key" ON "catalog_species"("scientificName");

-- CreateIndex
CREATE INDEX "catalog_species_commonName_id_idx" ON "catalog_species"("commonName", "id");

-- CreateIndex
CREATE INDEX "catalog_species_tags_idx" ON "catalog_species" USING GIN ("tags");

-- Full-text search document. Names rank above native range, which ranks above description.
-- Queried in apps/api/src/lib/catalogSearch.ts; the expression index below must match it exactly.
CREATE FUNCTION catalog_species_search_vector(
    common_name TEXT, scientific_name TEXT, native_range TEXT, description TEXT
) RETURNS tsvector LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
    SELECT setweight(to_tsvector('english'::regconfig, common_name || ' ' || scientific_name), 'A') ||
           setweight(to_tsvector('english'::regconfig, coalesce(native_range, '')), 'B') ||
           setweight(to_tsvector('english'::regconfig, coalesce(description, '')), 'C')
$$;

CREATE INDEX "catalog_species_search_idx" ON "catalog_species" USING GIN (
    catalog_species_search_vector("commonName", "scientificName", "nativeRange", "description")
);
