import { builder } from "../builder";

builder.prismaObject("PlanNote", {
  description: "A note on the printed planting plan, with a leader line from its text to the spot it describes.",
  fields: (t) => ({
    id: t.exposeID("id"),
    text: t.exposeString("text"),
    anchor: t.field({
      type: ["Float"],
      description: "[lng, lat] of the spot the leader line points to.",
      resolve: (note) => [note.anchorLng, note.anchorLat],
    }),
    label: t.field({
      type: ["Float"],
      description: "[lng, lat] where the note's text sits.",
      resolve: (note) => [note.labelLng, note.labelLat],
    }),
    updatedAt: t.expose("updatedAt", { type: "DateTime" }),
  }),
});
