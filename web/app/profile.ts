import { legacyCourse } from "../content/catalog.ts";
import { ui } from "../i18n/index.ts";
import { createProgress, validate, type Grades } from "./progress.ts";

export type Profile = Record<string, Grades>;
export function readProfile(ids: string[]): Profile {
  return Object.fromEntries(ids.map((id) => [id, createProgress(id).readProgress()]));
}
export function encodeProfile(courses: Profile) {
  return JSON.stringify(
    { format: "horizon-academy", version: 2, exportedAt: new Date().toISOString(), courses },
    null,
    2,
  );
}
export function decodeProfile(text: string, ids: string[]) {
  const data = JSON.parse(text);
  if (data?.version === 1) {
    const id = data.course === undefined ? legacyCourse : data.course;
    if (!ids.includes(id)) throw new Error(ui.profile.invalid);
    const { grades, date } = createProgress(id).decode(text);
    return { date, courses: { [id]: grades } };
  }
  if (
    data?.version !== 2 ||
    data.format !== "horizon-academy" ||
    typeof data.exportedAt !== "string" ||
    !Number.isFinite(Date.parse(data.exportedAt)) ||
    !data.courses ||
    typeof data.courses !== "object" ||
    Array.isArray(data.courses)
  )
    throw new Error(ui.errors.format);
  const keys = Object.keys(data.courses);
  if (!keys.length || keys.some((id) => !ids.includes(id))) throw new Error(ui.profile.invalid);
  const courses: Profile = Object.fromEntries(keys.map((id) => [id, validate(data.courses[id])]));
  return { date: new Date(data.exportedAt), courses };
}
// Validate every course first, and roll back earlier writes if storage runs out.
export function replaceCourses(courses: Profile) {
  const entries = Object.entries(courses).map(([id, grades]) => {
    const key = createProgress(id).storageKey;
    return { id, key, before: localStorage.getItem(key), next: JSON.stringify(validate(grades)) };
  });
  let done = 0;
  try {
    for (const entry of entries) {
      localStorage.setItem(entry.key, entry.next);
      done++;
    }
  } catch (e) {
    for (const { key, before } of entries.slice(0, done).toReversed()) {
      if (before === null) localStorage.removeItem(key);
      else localStorage.setItem(key, before);
    }
    throw e;
  }
  for (const { id } of entries) {
    try {
      sessionStorage.removeItem(id + "-exam-v1");
    } catch {
      /* Session storage can be disabled. */
    }
  }
}
export type Item = { region?: string; id: string; lesson: number; mode: number };
export function summarize(items: Item[], grades: Grades, now: number) {
  let attempts = 0,
    correct = 0,
    seen = 0,
    ok = 0,
    retained = 0,
    due = 0;
  for (const { id } of items) {
    const g = grades[id];
    if (!g) continue;
    if (g.due <= now) due++;
    if (!g.attempts) continue;
    seen++;
    attempts += g.attempts;
    correct += g.correct;
    if (g.grade === "ok") ok++;
    if (g.retained) retained++;
  }
  return { total: items.length, seen, attempts, correct, ok, retained, due };
}
