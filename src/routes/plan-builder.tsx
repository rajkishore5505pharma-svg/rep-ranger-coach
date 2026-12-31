import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Check, Dumbbell, Plus, Save, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_ROUTINES, LIMITS } from "@/lib/routine";
import { clampPlanEntry, loadWeeklyPlan, saveWeeklyPlan, WEEKDAYS, type WeeklyPlanEntry, type Weekday } from "@/lib/weekly-plan";
import type { Exercise } from "@/lib/history";

export const Route = createFileRoute("/plan-builder")({
  head: () => ({ meta: [
    { title: "Build a Weekly Plan — RageBit" },
    { name: "description", content: "Choose your exercises, set targets and schedule workouts across the week." },
    { property: "og:title", content: "Build a Weekly Plan — RageBit" },
    { property: "og:description", content: "Choose exercises and organize your week of training." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PlanBuilder,
});

const EXERCISES: { exercise: Exercise; icon: typeof Zap; detail: string }[] = [
  { exercise: "pushups", icon: Zap, detail: "Upper-body strength" },
  { exercise: "squats", icon: Dumbbell, detail: "Lower-body strength" },
  { exercise: "plank", icon: Timer, detail: "Core hold" },
];

function newEntry(exercise: Exercise): WeeklyPlanEntry {
  return { exercise, ...DEFAULT_ROUTINES[exercise], days: [] };
}

function PlanBuilder() {
  const [entries, setEntries] = useState<WeeklyPlanEntry[]>([]);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setEntries(loadWeeklyPlan().entries);
    setReady(true);
  }, []);

  const toggleExercise = (exercise: Exercise) => {
    setEntries((current) => current.some((entry) => entry.exercise === exercise)
      ? current.filter((entry) => entry.exercise !== exercise)
      : [...current, newEntry(exercise)]);
  };

  const updateEntry = (exercise: Exercise, update: (entry: WeeklyPlanEntry) => WeeklyPlanEntry) => {
    setEntries((current) => current.map((entry) => entry.exercise === exercise ? clampPlanEntry(update(entry)) : entry));
  };

  const toggleDay = (exercise: Exercise, day: Weekday) => updateEntry(exercise, (entry) => ({
    ...entry,
    days: entry.days.includes(day) ? entry.days.filter((item) => item !== day) : [...entry.days, day],
  }));

  const needsDays = entries.some((entry) => entry.days.length === 0);
  const save = () => {
    saveWeeklyPlan({ entries, updatedAt: Date.now() });
    void navigate({ to: "/weekly-plan" });
  };

  return <main className="rage min-h-dvh bg-background px-4 pb-10 text-foreground">
    <div className="mx-auto max-w-xl">
      <header className="flex items-center justify-between gap-3 py-5">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild aria-label="Back home"><Link to="/"><ArrowLeft /></Link></Button>
          <div><p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.3em] text-primary">Training protocol</p><h1 className="font-impact text-3xl uppercase">Build your week</h1></div>
        </div>
        <Button variant="outline" size="icon" asChild aria-label="View weekly plan"><Link to="/weekly-plan"><CalendarDays /></Link></Button>
      </header>
      <div className="hazard mb-5 h-2 w-24" />
      <p className="mb-5 text-sm text-muted-foreground">Pick your movements, set a target, then choose the days you’ll show up.</p>

      <section aria-label="Choose exercises" className="grid grid-cols-3 gap-2">
        {EXERCISES.map(({ exercise, icon: Icon, detail }) => {
          const selected = entries.some((entry) => entry.exercise === exercise);
          return <button key={exercise} type="button" aria-pressed={selected} onClick={() => toggleExercise(exercise)}
            className={`min-w-0 rounded-sm border-2 p-3 text-left transition-colors ${selected ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
            <Icon className={`mb-2 size-5 ${selected ? "text-primary" : "text-muted-foreground"}`} />
            <span className="block truncate font-impact text-base uppercase">{exercise === "pushups" ? "Push-Ups" : exercise === "squats" ? "Squats" : "Plank"}</span>
            <span className="mt-1 block text-[10px] leading-tight text-muted-foreground">{detail}</span>
            <span className="mt-2 block font-mono text-[9px] font-extrabold uppercase tracking-wider text-primary">{selected ? "Selected" : "Add"}</span>
          </button>;
        })}
      </section>

      <section className="mt-6 flex flex-col gap-3" aria-label="Exercise settings">
        {!ready && <div className="rounded-sm border border-border bg-card p-5 text-sm text-muted-foreground">Loading your plan…</div>}
        {ready && entries.length === 0 && <div className="rounded-sm border border-dashed border-border bg-card/60 p-6 text-center">
          <Plus className="mx-auto size-6 text-primary" /><p className="mt-2 font-impact text-xl uppercase">Choose an exercise above</p><p className="mt-1 text-xs text-muted-foreground">Your weekly schedule starts with one movement.</p>
        </div>}
        {entries.map((entry) => {
          const exercise = EXERCISES.find((item) => item.exercise === entry.exercise);
          const Icon = exercise?.icon ?? Zap;
          const targetLimits = entry.exercise === "plank" ? LIMITS.plankTarget : LIMITS.target;
          return <article key={entry.exercise} className="rounded-sm border-2 border-border bg-card p-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Icon className="size-5 text-primary" /><h2 className="font-impact text-xl uppercase">{exercise?.exercise === "pushups" ? "Push-Ups" : exercise?.exercise === "squats" ? "Squats" : "Plank"}</h2>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Sets
                <Input aria-label={`${entry.exercise} sets`} type="number" min={LIMITS.sets.min} max={LIMITS.sets.max} step={LIMITS.sets.step} value={entry.sets}
                  onChange={(event) => updateEntry(entry.exercise, (item) => ({ ...item, sets: Number(event.target.value) }))} className="mt-1 h-11 font-mono text-lg font-bold tabular-nums" />
              </label>
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">{entry.exercise === "plank" ? "Seconds / set" : "Reps / set"}
                <Input aria-label={`${entry.exercise} ${entry.exercise === "plank" ? "seconds" : "reps"} per set`} type="number" min={targetLimits.min} max={targetLimits.max} step={targetLimits.step} value={entry.target}
                  onChange={(event) => updateEntry(entry.exercise, (item) => ({ ...item, target: Number(event.target.value) }))} className="mt-1 h-11 font-mono text-lg font-bold tabular-nums" />
              </label>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">Training days</p>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = entry.days.includes(day);
                  return <button key={day} type="button" aria-label={`${day} for ${entry.exercise}`} aria-pressed={active} onClick={() => toggleDay(entry.exercise, day)}
                    className={`flex min-h-10 items-center justify-center rounded-sm border text-[10px] font-extrabold uppercase ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}>
                    {day.slice(0, 3)}
                  </button>;
                })}
              </div>
              {entry.days.length === 0 && <p className="mt-2 text-xs font-bold text-destructive">Choose at least one day for this exercise.</p>}
            </div>
          </article>;
        })}
      </section>

      <Button className="mt-5 h-12 w-full font-impact text-lg uppercase" disabled={!ready || entries.length === 0 || needsDays} onClick={save}>
        <Save className="size-5" /> Save weekly plan
      </Button>
      {entries.length > 0 && !needsDays && <p className="mt-2 text-center text-xs text-muted-foreground">Your plan replaces your current weekly schedule.</p>}
    </div>
  </main>;
}