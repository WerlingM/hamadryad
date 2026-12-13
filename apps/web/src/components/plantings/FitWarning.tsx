import { TriangleAlert } from "lucide-react";
import type { Moisture, MoistureExt, Sunlight, SunlightExt } from "../../gql/graphql";
import { conditionMismatches } from "../../lib/plantingAttributes";
import { InfoIcon } from "../ui/InfoIcon";

interface FitWarningProps {
  species: { sunlight: SunlightExt; moisture: MoistureExt };
  bed: { sunlight: Sunlight; moisture: Moisture };
  align?: "center" | "end";
}

/** A warning icon, with the reasons as its tooltip, when the species doesn't suit the bed. */
export function FitWarning({ species, bed, align }: FitWarningProps) {
  const issues = conditionMismatches(species, bed);
  if (!issues.length) return null;
  return <InfoIcon icons={TriangleAlert} label={issues.join(" ")} color="var(--color-goldenrod)" size={17} align={align} />;
}
