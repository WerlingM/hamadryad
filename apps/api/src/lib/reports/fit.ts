import type { Moisture, MoistureExt, Sunlight, SunlightExt } from "@prisma/client";

/**
 * Whether a species suits a bed: each of its sunlight and moisture needs either matches the bed
 * or is VARIABLE (tolerates a range). Same rule as the web app's fit warning on plantings.
 */
export function speciesFitsBed(
  species: { sunlight: SunlightExt; moisture: MoistureExt },
  bed: { sunlight: Sunlight; moisture: Moisture }
): boolean {
  const sunOk = species.sunlight === "VARIABLE" || species.sunlight === bed.sunlight;
  const moistureOk = species.moisture === "VARIABLE" || species.moisture === bed.moisture;
  return sunOk && moistureOk;
}
