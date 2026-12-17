import { ui } from "../i18n/index.ts";
import records from "./questions.json" with { type: "json" };
import skyQuestions from "./sky-skills.json" with { type: "json" };
export const skills = ["bright", "between", "navigate", "locate", "connect"] as const;
export type Skill = (typeof skills)[number];
export type SkyTask = {
  kind: Skill;
  code: string;
  pins: number[];
  ends?: string[];
  bearing?: number;
  highlight?: number[];
  name?: string;
};
export type Q = {
  id: string;
  topic: string;
  number: number;
  region?: string;
  sky?: SkyTask;
  variant?: { kind: string; values: number[] };
  seed?: number;
  lesson: number;
  mode: number;
  title: string;
  answers: string[];
  explain: string;
  hint: string;
  source: string;
  map?: string;
  blindTitle?: string;
  emphasis?: string;
  atlas?: { name: string; latin: string; genitive: string; stars: string };
  unit?: string;
  tolerance?: number;
};

export function checkDeck(items: Q[]) {
  if (!items.length) throw new Error(ui.errors.empty);
  const ids = new Set<string>();
  const numbers = new Set<number>();
  for (const q of items) {
    if (
      typeof q.id !== "string" ||
      !q.id.trim() ||
      q.id.trim() !== q.id ||
      q.id.length > 160 ||
      q.id in Object.prototype ||
      ids.has(q.id)
    ) {
      throw new Error(ui.errors.duplicate(q.id));
    }
    ids.add(q.id);
    if (!Number.isInteger(q.number) || q.number <= 0 || numbers.has(q.number) || !q.topic)
      throw new Error(ui.errors.data(q.id));
    numbers.add(q.number);
    if (
      ![0, 1, 2].includes(q.mode) ||
      !Number.isInteger(q.lesson) ||
      !Array.isArray(q.answers) ||
      !q.answers.length ||
      ![q.title, q.hint, q.source, q.explain, ...q.answers].every(
        (s) => typeof s === "string" && s.trim(),
      ) ||
      (q.unit !== undefined) !== (q.tolerance !== undefined) ||
      (q.tolerance !== undefined &&
        (!Number.isFinite(q.tolerance) ||
          q.tolerance < 0 ||
          !Number.isFinite(Number(q.answers[0])))) ||
      (q.map !== undefined && (!q.map || q.mode !== 0)) ||
      (q.atlas && (!q.map || !q.atlas.name || !q.atlas.latin))
    ) {
      throw new Error(ui.errors.data(q.id));
    }
  }
  return items;
}
export const deck = checkDeck([
  ...records,
  ...skyQuestions.map((q) => {
    const kind = skills.find((k) => k === q.sky.kind);
    if (!kind || !q.sky.pins.length || q.topic !== "sky-" + q.sky.code)
      throw new Error(ui.errors.data(q.id));
    return { ...q, sky: { ...q.sky, kind } };
  }),
]);
export const atlas = deck.flatMap((question) =>
  question.atlas ? [{ question, ...question.atlas }] : [],
);

export function constellation(q: Q) {
  const code = q.map ?? q.region ?? q.sky?.code;
  return code ? atlas.find((entry) => entry.question.map === code) : undefined;
}
export function explanation(q: Q) {
  const entry = constellation(q);
  return entry
    ? ui.sky.fullExplanation(q.explain, entry.latin, entry.genitive, entry.question.map!)
    : q.explain;
}
