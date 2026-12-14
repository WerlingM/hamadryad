import {
  BloomColor,
  MemberRole,
  Moisture,
  MoistureExt,
  NativeStatus,
  PlantForm,
  PlantingStatus,
  Sunlight,
  SunlightExt,
  SymbolPattern,
  YardLocation,
} from "@prisma/client";
import { builder } from "./builder";

export const MemberRoleEnum = builder.enumType(MemberRole, { name: "MemberRole" });
export const YardLocationEnum = builder.enumType(YardLocation, { name: "YardLocation" });
export const SunlightEnum = builder.enumType(Sunlight, { name: "Sunlight" });
export const MoistureEnum = builder.enumType(Moisture, { name: "Moisture" });
export const SunlightExtEnum = builder.enumType(SunlightExt, {
  name: "SunlightExt",
  description: "Catalog sunlight tolerance; VARIABLE means the species tolerates a range.",
});
export const MoistureExtEnum = builder.enumType(MoistureExt, {
  name: "MoistureExt",
  description: "Catalog moisture tolerance; VARIABLE means the species tolerates a range.",
});
export const PlantingStatusEnum = builder.enumType(PlantingStatus, {
  name: "PlantingStatus",
  description: "PLANNED: not in the ground yet. PLANTED: growing. REMOVED: died or taken out, kept for history.",
});
export const PlantFormEnum = builder.enumType(PlantForm, {
  name: "PlantForm",
  description: "What kind of plant it is; sets the plan symbol's shape and the maintenance rules.",
});
export const NativeStatusEnum = builder.enumType(NativeStatus, { name: "NativeStatus" });
export const BloomColorEnum = builder.enumType(BloomColor, { name: "BloomColor", description: "Main flower color, from a fixed palette." });
export const SymbolPatternEnum = builder.enumType(SymbolPattern, {
  name: "SymbolPattern",
  description: "Mark drawn inside a plan symbol to tell species of the same color apart.",
});
