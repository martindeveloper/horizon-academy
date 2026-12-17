import { ui } from "../i18n/index.ts";
import type { Item } from "./profile.ts";
import type { Grades } from "./progress.ts";

export type Source = "learn" | "practice" | "exam";
type Stamp = { at: number; source: Source };
const milestones = ["solved", "reviewed", "exam", "perfect"] as const;
export type History = Partial<Record<(typeof milestones)[number], Stamp>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
export function history(value: unknown): History {
  if (!isRecord(value)) throw new Error(ui.errors.grade);
  const result: History = {};
  for (const key of milestones) {
    const v = value[key];
    if (v === undefined) continue;
    if (
      !v ||
      typeof v !== "object" ||
      !("at" in v) ||
      typeof v.at !== "number" ||
      !Number.isSafeInteger(v.at) ||
      v.at <= 0 ||
      v.at > 8640000000000000 ||
      !("source" in v) ||
      (v.source !== "learn" && v.source !== "practice" && v.source !== "exam") ||
      ((key === "exam" || key === "perfect") && v.source !== "exam")
    )
      throw new Error(ui.errors.grade);
    result[key] = { at: v.at, source: v.source };
  }
  return result;
}
type Goal = {
  id: keyof typeof ui.badges.names;
  target: number;
  mode?: number;
  maps?: boolean;
  metric?: keyof History;
  path: string;
};
const goals: Goal[] = [
  { id: "first", target: 1, path: "learn" },
  { id: "ten", target: 10, path: "practice" },
  { id: "sky", mode: 0, target: 10, path: "practice/sky" },
  { id: "math", mode: 1, target: 5, path: "practice/calculations" },
  { id: "knowledge", mode: 2, target: 10, path: "practice/knowledge" },
  { id: "maps", maps: true, target: 5, path: "practice/maps" },
  { id: "review", metric: "reviewed", target: 5, path: "practice" },
  { id: "fifty", target: 50, path: "practice" },
  { id: "hundred", target: 100, path: "practice" },
  { id: "memory", metric: "reviewed", target: 25, path: "practice" },
  { id: "exam", metric: "exam", target: 1, path: "exam" },
  { id: "perfect", metric: "perfect", target: 1, path: "exam" },
];
export function achievements(items: Item[], grades: Grades, hasExam: boolean) {
  return goals.flatMap((goal) => {
    const metric = goal.metric ?? "solved";
    const pool = items.filter(
      (q) => (goal.mode === undefined || q.mode === goal.mode) && (!goal.maps || q.region),
    );
    if (pool.length < goal.target || (goal.path === "exam" && !hasExam)) return [];
    const hits = pool
      .flatMap((q) => {
        const g = grades[q.id];
        if (!g) return [];
        const stamp = g.history?.[metric];
        if (
          !stamp &&
          !(metric === "solved" && g.correct > 0) &&
          !(metric === "reviewed" && (g.retained || g.priorReview))
        )
          return [];
        return [{ stamp, lesson: q.lesson }];
      })
      .toSorted((a, b) => (a.stamp?.at ?? 0) - (b.stamp?.at ?? 0));
    const hit = hits.at(goal.target - 1);
    return [
      {
        ...goal,
        count: Math.min(goal.target, hits.length),
        earned: !!hit,
        stamp: hit?.stamp,
        lesson: hit?.lesson,
      },
    ];
  });
}
export type Badge = ReturnType<typeof achievements>[number];
export function recordMilestones(
  before: Grades,
  next: Grades,
  marks: { id: string; grade: string }[],
  source: Source,
  at: number,
) {
  const stamp = { source, at };
  const perfect = source === "exam" && marks.every((m) => m.grade === "ok");
  for (const [index, { id, grade }] of marks.entries()) {
    const old = before[id],
      g = next[id];
    const h = { ...old?.history };
    if (!old?.correct && grade === "ok") h.solved = stamp;
    if (old?.priorReview || (!h.reviewed && old?.retained)) next[id] = { ...g, priorReview: true };
    if (!h.reviewed && !old?.priorReview && !old?.retained && g.retained) h.reviewed = stamp;
    if (source === "exam" && index === 0) {
      h.exam ??= stamp;
      if (perfect) h.perfect ??= stamp;
    }
    if (Object.keys(h).length) next[id] = { ...next[id], history: h };
  }
}
