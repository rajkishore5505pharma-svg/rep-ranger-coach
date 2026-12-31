import { describe, expect, it } from "vitest";
import { clampPlanEntry, scheduleForDay, type WeeklyPlan } from "@/lib/weekly-plan";

describe("weekly workout plans", () => {
  it("keeps exercise targets within the existing exercise limits", () => {
    expect(clampPlanEntry({ exercise: "plank", sets: 15, target: 999, rest: 30, days: ["Monday", "Monday"] }))
      .toEqual({ exercise: "plank", sets: 10, target: 300, rest: 30, days: ["Monday"] });
  });

  it("shows only the exercises scheduled for a selected weekday", () => {
    const plan: WeeklyPlan = {
      updatedAt: 1,
      entries: [
        { exercise: "pushups", sets: 3, target: 10, rest: 60, days: ["Monday", "Friday"] },
        { exercise: "squats", sets: 4, target: 12, rest: 60, days: ["Wednesday"] },
      ],
    };
    expect(scheduleForDay(plan, "Friday").map((entry) => entry.exercise)).toEqual(["pushups"]);
    expect(scheduleForDay(plan, "Sunday")).toEqual([]);
  });
});