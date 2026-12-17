import type { Q } from "../content/deck.ts";
import type { Course } from "./course.ts";
export type Attempt = { items: Q[]; answers: string[]; done: boolean };
export function createSession({ info, deck, variant, exam, examSize }: Course) {
  const key = info.id + "-exam-v1";
  function remember(attempt: Attempt | null) {
    try {
      if (!attempt) {
        sessionStorage.removeItem(key);
        return;
      }
      const { items, answers } = attempt;
      sessionStorage.setItem(
        key,
        JSON.stringify({ items: items.map((q) => [q.id, q.seed ?? 0]), answers }),
      );
    } catch {
      /* Pokračovat lze i bez dočasného úložiště. */
    }
  }
  function recover(): Attempt | null {
    if (!exam) return null;
    try {
      const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (
        !data ||
        !Array.isArray(data.items) ||
        data.items.length !== examSize ||
        !Array.isArray(data.answers) ||
        data.answers.length > examSize ||
        !data.answers.every((v: unknown) => typeof v === "string")
      )
        return null;
      const items: Q[] = [];
      for (const [id, seed] of data.items) {
        const q = deck.find((item) => item.id === id);
        if (!q || !Number.isSafeInteger(seed) || seed < 0 || items.some((item) => item.id === id))
          return null;
        items.push(variant(q, seed));
      }
      return { items, answers: data.answers, done: data.answers.length === items.length };
    } catch {
      return null;
    }
  }
  return { remember, recover };
}
