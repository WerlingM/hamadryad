import { builder } from "../builder";
import { CAN_VIEW, requireHomeRole } from "../../lib/homeAccess";
import { reportHomeIds } from "../../lib/reports/access";
import { bedSummaries, crossHomeCandidates, maintenanceItems } from "../../lib/reports/queries";
import { BedSummary, CrossHomeCandidate, MaintenanceItem, PurchaseHistoryFilter } from "../types/reports";

builder.queryField("purchaseHistory", (t) =>
  t.prismaField({
    type: ["Planting"],
    authScopes: { authenticated: true },
    description:
      "Plantings with any purchase details (date, price, or source), newest purchase first, including removed ones.",
    args: { filter: t.arg({ type: PurchaseHistoryFilter }) },
    resolve: async (query, _root, { filter }, ctx) => {
      const homeIds = await reportHomeIds(ctx, filter?.homeId ? String(filter.homeId) : null);
      const datePurchased = {
        ...(filter?.from ? { gte: new Date(filter.from) } : {}),
        ...(filter?.to ? { lte: new Date(filter.to) } : {}),
      };
      return ctx.prisma.planting.findMany({
        ...query,
        where: {
          bed: { yard: { homeId: { in: homeIds } } },
          OR: [{ datePurchased: { not: null } }, { pricePaidCents: { not: null } }, { source: { not: null } }],
          ...(Object.keys(datePurchased).length ? { datePurchased } : {}),
          ...(filter?.source?.trim() ? { source: { contains: filter.source.trim(), mode: "insensitive" } } : {}),
        },
        orderBy: [{ datePurchased: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      });
    },
  })
);

builder.queryField("bedSummary", (t) =>
  t.field({
    type: [BedSummary],
    authScopes: { authenticated: true },
    description: "Per-bed planting counts and spend for a home, in yard and bed order.",
    args: { homeId: t.arg.id({ required: true }) },
    resolve: async (_root, { homeId }, ctx) => {
      await requireHomeRole(ctx, String(homeId), CAN_VIEW);
      return bedSummaries(ctx.prisma, String(homeId));
    },
  })
);

builder.queryField("maintenanceCalendar", (t) =>
  t.field({
    type: [MaintenanceItem],
    authScopes: { authenticated: true },
    description:
      "Seasonal tasks for current and planned plantings, from plant type and bloom time (mid-Atlantic native-garden guidance). " +
      "All your homes when homeId is omitted; all months when month is omitted.",
    args: { homeId: t.arg.id(), month: t.arg.int() },
    resolve: async (_root, { homeId, month }, ctx) => {
      const homeIds = await reportHomeIds(ctx, homeId ? String(homeId) : null);
      const items = await maintenanceItems(ctx.prisma, homeIds, new Date());
      return month ? items.filter((i) => i.month === month) : items;
    },
  })
);

builder.queryField("crossHomeCandidates", (t) =>
  t.field({
    type: [CrossHomeCandidate],
    authScopes: { authenticated: true },
    description:
      "Species growing (PLANTED) at the source home, not already planted or planned at the target, that suit at least one target bed's sun and moisture.",
    args: { sourceHomeId: t.arg.id({ required: true }), targetHomeId: t.arg.id({ required: true }) },
    resolve: async (_root, { sourceHomeId, targetHomeId }, ctx) => {
      await requireHomeRole(ctx, String(sourceHomeId), CAN_VIEW);
      await requireHomeRole(ctx, String(targetHomeId), CAN_VIEW);
      return crossHomeCandidates(ctx.prisma, String(sourceHomeId), String(targetHomeId));
    },
  })
);
