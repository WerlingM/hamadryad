/** The features of a saved layer (already validated by the API), or none. */
export function layerFeatures<F>(featureCollection: unknown): F[] {
  const fc = featureCollection as { features?: unknown[] } | null | undefined;
  return (fc?.features ?? []) as F[];
}

export const toFeatureCollection = <F>(features: F[]) => ({ type: "FeatureCollection" as const, features });
