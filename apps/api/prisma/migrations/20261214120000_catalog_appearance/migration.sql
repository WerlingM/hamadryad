-- CreateEnum
CREATE TYPE "PlantForm" AS ENUM ('TREE', 'SHRUB', 'VINE', 'PERENNIAL', 'GRASS', 'SEDGE', 'FERN');
CREATE TYPE "NativeStatus" AS ENUM ('NATIVE', 'NON_NATIVE', 'INVASIVE');
CREATE TYPE "BloomColor" AS ENUM ('WHITE', 'YELLOW', 'ORANGE', 'RED', 'PINK', 'MAGENTA', 'LAVENDER', 'PURPLE', 'BLUE');
CREATE TYPE "SymbolPattern" AS ENUM ('DOT', 'RING', 'STAR', 'SPOKES', 'CROSS', 'PETALS', 'TUFT', 'FROND');

-- AlterTable
ALTER TABLE "catalog_species"
  ADD COLUMN "form" "PlantForm",
  ADD COLUMN "nativeStatus" "NativeStatus",
  ADD COLUMN "bloomColor" "BloomColor",
  ADD COLUMN "symbolPattern" "SymbolPattern",
  ADD COLUMN "symbolColor" TEXT;

-- Plant form used to be a tag. Move it to the new column, in the order the maintenance rules
-- checked tags, then drop the form tags. "groundcover" stays a tag: it describes a use, not a form.
UPDATE "catalog_species" SET "form" = CASE
  WHEN 'tree' = ANY(tags) THEN 'TREE'
  WHEN 'shrub' = ANY(tags) THEN 'SHRUB'
  WHEN 'vine' = ANY(tags) THEN 'VINE'
  WHEN 'grass' = ANY(tags) AND "scientificName" LIKE 'Carex %' THEN 'SEDGE'
  WHEN 'grass' = ANY(tags) THEN 'GRASS'
  WHEN 'fern' = ANY(tags) THEN 'FERN'
  WHEN tags && ARRAY['perennial', 'groundcover', 'spring-ephemeral'] THEN 'PERENNIAL'
END::"PlantForm";

UPDATE "catalog_species"
SET tags = ARRAY(SELECT t FROM unnest(tags) AS t WHERE t NOT IN ('tree', 'shrub', 'vine', 'perennial', 'grass', 'fern'));
