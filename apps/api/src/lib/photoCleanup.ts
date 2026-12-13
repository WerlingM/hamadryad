import type { Prisma } from "@prisma/client";
import type { GraphQLContext } from "../context";
import { deletePhotoFiles } from "./photoStorage";

/**
 * Run a delete that cascades to planting photos, then remove their files from disk.
 * Files go only after the database delete succeeds, so a failed delete never orphans a row.
 */
export async function deleteWithPhotos(
  ctx: GraphQLContext,
  photos: Prisma.PlantingPhotoWhereInput,
  runDelete: () => Promise<unknown>
): Promise<void> {
  const doomed = await ctx.prisma.plantingPhoto.findMany({ where: photos, select: { storagePath: true } });
  await runDelete();
  await deletePhotoFiles(doomed.map((p) => p.storagePath));
}
