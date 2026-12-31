import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Dumbbell, Pencil, Plus, Timer, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loadWeeklyPlan, scheduleForDay, WEEKDAYS, WEEKLY_PLAN_EVENT, type WeeklyPlan, type Weekday } from "@/lib/weekly-plan";

export const Route = createFileRoute("/weekly-plan")({
  head: () => ({ meta: [
    { title: "Weekly Workout Plan — RageBit" },
    { name: "description", content: "See your scheduled exercises, sets and targets for every day of the week." },
    { property: "og:title", content: "Weekly Workout Plan — RageBit" },
    { property: "og:description", content: "Your training schedule, day by day." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: WeeklyPlanPage,
});

function weekdayForToday(): Weekday {
  const today = new Date().getDay();
  return WEEKDAYS[(today + 6) % 7] ?? "Monday";
}

function WeeklyPlanPage() {
  const [plan, setPlan] = useState<WeeklyPlan>({ entries: [], updatedAt: 0 });
  const [selectedDay, setSelectedDay] = useState<Weekday>("Monday");
  useEffect(() => {
    const refresh = () => setPlan(loadWeeklyPlan());
    refresh();
    setSelectedDay(weekdayForToday());
    window.addEventListener(WEEKLY_PLAN_EVENT, refresh);
    return () => window.removeEventListener(WEEKLY_PLAN_EVENT, refresh);
  }, []);

  const sessions = scheduleForDay(plan, selectedDay);
  return <main className="rage min-h-dvh bg-background px-4 pb-10 text-foreground">
    <div className="mx-auto max-w-xl">
      <header className="flex items-center justify-between gap-3 py-5">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild aria-label="Back home"><Link to="/"><ArrowLeft /></Link></Button>
          <div><p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.3em] text-primary">Week by week</p><h1 className="font-impact text-3xl uppercase">Training plan</h1></div>
        </div>
        <Button variant="outline" size="icon" asChild aria-label="Edit weekly plan"><Link to="/plan-builder"><Pencil /></Link></Button>
      </header>
      <div className="hazard mb-5 h-2 w-24" />
      <div className="mb-5 flex items-center gap-3 rounded-sm border-2 border-border bg-card p-4">
        <CalendarDays className="size-6 shrink-0 text-primary" />
        <div><p className="font-impact text-lg uppercase">Your week. Your work.</p><p className="text-xs text-muted-foreground">Tap a day to see what’s on deck.</p></div>
      </div>

      <nav aria-label="Choose a day" className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((day) => {
          const count = scheduleForDay(plan, day).length;
          const selected = selectedDay === day;
          return <button key={day} type="button" aria-label={day} aria-pressed={selected} onClick={() => setSelectedDay(day)}
            className={`relative flex min-h-12 flex-col items-center justify-center rounded-sm border-2 text-[10px] font-extrabold uppercase ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>
            <span>{day.slice(0, 3)}</span>
            {count > 0 && <span className={`mt-0.5 size-1.5 rounded-full ${selected ? "bg-primary-foreground" : "bg-primary"}`} />}
          </button>;
        })}
      </nav>

      <section className="mt-5" aria-label={`${selectedDay} workouts`}>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-impact text-2xl uppercase">{selectedDay}</h2>
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">{sessions.length} {sessions.length === 1 ? "session" : "sessions"}</span>
        </div>
        {sessions.length === 0 ? <div className="rounded-sm border border-dashed border-border bg-card/60 p-7 text-center">
          <CalendarDays className="mx-auto size-7 text-muted-foreground" />
          <p className="mt-3 font-impact text-xl uppercase">Recovery or rest</p>
          <p className="mt-1 text-xs text-muted-foreground">No exercises scheduled for {selectedDay}.</p>
        </div> : <div className="flex flex-col gap-3">
          {sessions.map((entry) => {
            const Icon = entry.exercise === "pushups" ? Zap : entry.exercise === "squats" ? Dumbbell : Timer;
            const title = entry.exercise === "pushups" ? "Push-Ups" : entry.exercise === "squats" ? "Squats" : "Plank";
            return <article key={entry.exercise} className="rounded-sm border-2 border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground"><Icon className="size-5" /></div>
                <div className="min-w-0 flex-1"><h3 className="truncate font-impact text-xl uppercase">{title}</h3><p className="font-mono text-xs font-bold text-muted-foreground">{entry.sets} sets × {entry.target} {entry.exercise === "plank" ? "sec" : "reps"}</p></div>
                <span className="shrink-0 border border-primary px-2 py-1 font-mono text-[9px] font-extrabold uppercase text-primary">Queued</span>
              </div>
            </article>;
          })}
        </div>}
      </section>

      {plan.entries.length === 0 && <div className="mt-5 rounded-sm border-2 border-border bg-card p-5 text-center">
        <h2 className="font-impact text-xl uppercase">No weekly plan yet</h2><p className="mt-1 text-sm text-muted-foreground">Choose exercises, set your targets and build a schedule.</p>
        <Button asChild className="mt-4 w-full font-impact uppercase"><Link to="/plan-builder"><Plus className="size-4" /> Build your plan</Link></Button>
      </div>}

      {plan.entries.length > 0 && <Button asChild variant="outline" className="mt-5 w-full font-impact uppercase"><Link to="/plan-builder"><Pencil className="size-4" /> Edit this plan</Link></Button>}
    </div>
  </main>;
}