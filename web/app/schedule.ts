import type { Q } from "../content/deck.ts";
import type { Grades } from "./progress.ts";

// Termín má přednost před střídáním okruhů. Nové otázky patří mezi
// splatná opakování a dobrovolné procvičování před termínem.
export function assignment(
  pool: Q[],
  grades: Grades,
  now: number,
  previous?: Q,
  random = Math.random,
): Q | undefined {
  if (pool.length < 2) return pool[0];
  const available = pool.filter((q) => q.id !== previous?.id);
  const rank = (q: Q) => {
    const grade = grades[q.id];
    if (!grade) return 0;
    return grade.due <= now ? grade.due - now - 1 : grade.due - now;
  };
  const best = Math.min(...available.map(rank));
  const tied = available.filter((q) => rank(q) === best);
  const different = tied.filter((q) => q.topic !== previous?.topic);
  const candidates = different.length ? different : tied;
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  // Losujeme nejprve okruh, aby velká sada otázek nepřevážila ostatní.
  const modes = [...new Set(candidates.map((q) => q.mode))].toSorted((a, b) => a - b);
  const mode = previous ? (modes.find((m) => m > previous.mode) ?? modes[0]) : pick(modes);
  return pick(candidates.filter((q) => q.mode === mode));
}
