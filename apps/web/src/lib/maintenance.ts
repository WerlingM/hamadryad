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
