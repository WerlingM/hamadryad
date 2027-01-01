/**
 * @file Keeps stored photos in step with the database when records are deleted.
 */

import type { Prisma } from "@prisma/client";
import type { GraphQLContext } from "../context";
import { deletePhotoFiles } from "./photoStorage";

/**
 * Runs a delete that cascades to planting photos, then removes their files from storage.
 * Files go only after the database delete succeeds, so a failed delete never orphans a row.
 *
 * @param ctx - Request context.
 * @param photos - Which photos the delete will remove.
 * @param runDelete - The database delete.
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
