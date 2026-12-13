import { MemberRole, Moisture, MoistureExt, PlantingStatus, Sunlight, SunlightExt, YardLocation } from "@prisma/client";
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
