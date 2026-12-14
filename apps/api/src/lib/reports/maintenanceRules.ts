import type { PlantForm } from "@prisma/client";

/**
 * Seasonal maintenance tasks derived from a species' plant form, a few tags and bloom months, written
 * for native gardens in the mid-Atlantic (USDA zones 6–8): leave stems standing over winter for
 * overwintering insects and birds, cut back in spring, prune spring-flowering shrubs after bloom.
 * Generic guidance only; a planting's own maintenance notes are shown alongside.
 */

export const MAINTENANCE_TASKS = ["PLANT", "PRUNE", "CUT_BACK", "DEADHEAD", "LEAVE_SEEDHEADS", "LEAVE_STANDING", "WATER"] as const;
export type MaintenanceTask = (typeof MAINTENANCE_TASKS)[number];

export interface RuleSpecies {
  form: PlantForm | null;
  tags: string[];
  bloomMonthStart: number | null;
  bloomMonthEnd: number | null;
}

export interface RulePlanting {
  status: "PLANNED" | "PLANTED" | "REMOVED";
  datePlanted: Date | null;
  species: RuleSpecies;
}

export interface Task {
  month: number;
  task: MaintenanceTask;
  detail: string;
}

type PlantType = "tree" | "shrub" | "vine" | "grass" | "fern" | "spring-ephemeral" | "perennial";

/** Sedges get grass care; a perennial tagged "spring-ephemeral" gets its own rule. */
function plantType({ form, tags }: RuleSpecies): PlantType | null {
  if (form === "SEDGE") return "grass";
  if (form === "PERENNIAL" && tags.includes("spring-ephemeral")) return "spring-ephemeral";
  return form ? (form.toLowerCase() as PlantType) : null;
}
const nextMonth = (m: number) => (m % 12) + 1;

/** Months from start to end inclusive, wrapping the year (Nov–Feb). */
export function monthRange(start: number, end: number): number[] {
  const months = [start];
  for (let m = start; m !== end; m = nextMonth(m)) months.push(nextMonth(m));
  return months;
}

/**
 * Whether a planting's first summer (June–August) is still to come or under way: the summer of
 * the year it was planted, or the next one if it went in after August.
 */
function firstSummerAhead(datePlanted: Date | null, today: Date): boolean {
  if (!datePlanted) return false;
  const year = datePlanted.getUTCFullYear() + (datePlanted.getUTCMonth() >= 8 ? 1 : 0);
  return today < new Date(Date.UTC(year, 8, 1)); // before September 1 of that summer
}

function speciesTasks(species: RuleSpecies): Task[] {
  const type = plantType(species);
  const { bloomMonthStart: start, bloomMonthEnd: end } = species;
  const blooms = start !== null && end !== null;
  const tasks: Task[] = [];

  switch (type) {
    case "tree":
      tasks.push({ month: 1, task: "PRUNE", detail: "While dormant, remove dead, damaged, or crossing branches. Leave major pruning to an arborist." });
      break;
    case "shrub":
      if (blooms && end <= 6) {
        tasks.push({
          month: nextMonth(end),
          task: "PRUNE",
          detail: "Prune right after flowering, if needed. It blooms on last year's wood, so pruning later removes next year's flowers.",
        });
      } else {
        tasks.push({ month: 2, task: "PRUNE", detail: "Prune in late winter while dormant, if needed. It blooms on new growth." });
      }
      break;
    case "vine":
      tasks.push({ month: 2, task: "PRUNE", detail: "Trim back while dormant to keep it in bounds." });
      break;
    case "grass":
      tasks.push({ month: 11, task: "LEAVE_STANDING", detail: "Leave it standing over winter for shelter and seed, and for winter interest." });
      tasks.push({ month: 3, task: "CUT_BACK", detail: "Cut back to a few inches before new green shoots appear." });
      break;
    case "fern":
      tasks.push({ month: 3, task: "CUT_BACK", detail: "Trim last year's tattered fronds before the new fiddleheads unfurl." });
      break;
    case "spring-ephemeral":
      tasks.push({ month: 5, task: "LEAVE_STANDING", detail: "Let the foliage yellow and die back on its own; it feeds next year's growth. Mark the spot so it isn't dug up." });
      break;
    case "perennial":
      tasks.push({ month: 11, task: "LEAVE_STANDING", detail: "Leave stems standing over winter. Native bees and other insects overwinter in them, and birds eat the seeds." });
      tasks.push({
        month: 4,
        task: "CUT_BACK",
        detail: "Cut back last year's dead stems once days are steadily in the 50s °F, leaving 8–24 in of stubble for stem-nesting bees.",
      });
      break;
  }

  // Flowers: deadhead, or leave the seed for birds. Not for trees and shrubs.
  if (blooms && (type === "perennial" || type === null)) {
    if (species.tags.includes("bird-food")) {
      tasks.push({ month: nextMonth(end), task: "LEAVE_SEEDHEADS", detail: "Leave the seed heads after flowering; birds such as goldfinches feed on them." });
    } else {
      for (const month of monthRange(start, end)) {
        tasks.push({ month, task: "DEADHEAD", detail: "Optional: snip spent flowers to extend the bloom." });
      }
    }
  }
  return tasks;
}

/** Tasks for one planting: its species' seasonal care, plus planting and first-summer watering. */
export function plantingTasks(planting: RulePlanting, today: Date): Task[] {
  if (planting.status === "REMOVED") return [];
  if (planting.status === "PLANNED") {
    const detail = "Planned: plant in spring or fall, when it's cool and the soil is moist.";
    return [
      { month: 4, task: "PLANT", detail },
      { month: 10, task: "PLANT", detail },
    ];
  }
  const tasks = speciesTasks(planting.species);
  if (firstSummerAhead(planting.datePlanted, today)) {
    for (const month of [6, 7, 8]) {
      tasks.push({ month, task: "WATER", detail: "Newly planted: water deeply once a week in its first summer when there's less than an inch of rain." });
    }
  }
  return tasks;
}
