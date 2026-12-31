import type { Exercise } from "./history";
import { clampRoutine, type Routine } from "./routine";

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export type WeeklyPlanEntry = Routine & { exercise: Exercise; days: Weekday[] };
export type WeeklyPlan = { entries: WeeklyPlanEntry[]; updatedAt: number };

const PLAN_KEY = "ragebit-weekly-plan";
export const WEEKLY_PLAN_EVENT = "ragebit-weekly-plan-changed";
let planOwner: string | null = null;

const planKey = () => planOwner ? `${PLAN_KEY}:${planOwner}` : PLAN_KEY;

export function setWeeklyPlanOwner(id: string | null) {
  planOwner = id;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(WEEKLY_PLAN_EVENT));
}

export function loadWeeklyPlan(): WeeklyPlan {
  if (typeof window === "undefined") return { entries: [], updatedAt: 0 };
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(planKey()) ?? "null");
    if (!saved || typeof saved !== "object") return { entries: [], updatedAt: 0 };
    const record = saved as { entries?: unknown; updatedAt?: unknown };
    if (!Array.isArray(record.entries)) return { entries: [], updatedAt: 0 };
    const entries = record.entries.filter((entry): entry is WeeklyPlanEntry => {
      if (!entry || typeof entry !== "object") return false;
      const item = entry as Partial<WeeklyPlanEntry>;
      return (item.exercise === "pushups" || item.exercise === "squats" || item.exercise === "plank")
        && typeof item.sets === "number" && typeof item.target === "number" && typeof item.rest === "number"
        && Array.isArray(item.days) && item.days.every((day) => WEEKDAYS.includes(day));
    }).map(clampPlanEntry);
    return { entries, updatedAt: typeof record.updatedAt === "number" ? record.updatedAt : 0 };
  } catch {
    return { entries: [], updatedAt: 0 };
  }
}

export function saveWeeklyPlan(plan: WeeklyPlan): WeeklyPlan {
  const saved = { entries: plan.entries.map(clampPlanEntry), updatedAt: Date.now() };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(planKey(), JSON.stringify(saved));
    window.dispatchEvent(new Event(WEEKLY_PLAN_EVENT));
  }
  return saved;
}

export function clampPlanEntry(entry: WeeklyPlanEntry): WeeklyPlanEntry {
  const routine = clampRoutine(entry, entry.exercise);
  return {
    ...routine,
    exercise: entry.exercise,
    days: WEEKDAYS.filter((day) => entry.days.includes(day)),
  };
}

export function scheduleForDay(plan: WeeklyPlan, day: Weekday): WeeklyPlanEntry[] {
  return plan.entries.filter((entry) => entry.days.includes(day));
}

export function exerciseName(exercise: Exercise): string {
  if (exercise === "pushups") return "Push-Ups";
  if (exercise === "squats") return "Squats";
  return "Plank";
}

export function targetUnit(exercise: Exercise): "reps" | "seconds" {
  return exercise === "plank" ? "seconds" : "reps";
}