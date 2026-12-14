import { Bird, Droplets, Flower2, Scissors, ScissorsLineDashed, Shovel, Wheat, type LucideIcon } from "lucide-react";
import type { MaintenanceTask } from "../gql/graphql";

/** Labels and icons for maintenance tasks, in the order the calendar lists them. */
export const TASKS: Record<MaintenanceTask, { label: string; icon: LucideIcon }> = {
  PLANT: { label: "Plant", icon: Shovel },
  PRUNE: { label: "Prune", icon: Scissors },
  CUT_BACK: { label: "Cut back", icon: ScissorsLineDashed },
  DEADHEAD: { label: "Deadhead", icon: Flower2 },
  LEAVE_SEEDHEADS: { label: "Leave seed heads", icon: Bird },
  LEAVE_STANDING: { label: "Leave standing", icon: Wheat },
  WATER: { label: "Water", icon: Droplets },
};
export const TASK_ORDER = Object.keys(TASKS) as MaintenanceTask[];

/** Full month names in the user's locale, January first. */
export const MONTH_NAMES = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleString(undefined, { month: "long" }));

/** One month's items for a task, split where the advice differs (a grass and a fern are cut back differently). */
export function groupByDetail<T extends { task: MaintenanceTask; detail: string }>(items: T[], task: MaintenanceTask) {
  const groups = new Map<string, T[]>();
  for (const item of items.filter((i) => i.task === task)) groups.set(item.detail, [...(groups.get(item.detail) ?? []), item]);
  return [...groups].map(([detail, group]) => ({ detail, items: group }));
}
