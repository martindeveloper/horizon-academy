import { deck, skills, type Q } from "../content/deck.ts";
import fields from "../content/fields.json" with { type: "json" };
import topics from "../content/learn.json" with { type: "json" };
import { ui } from "../i18n/index.ts";
import { firstShuffle, permutations, shuffled, starOrder } from "./order.ts";
import type { Grades } from "./progress.ts";

export const units = topics.map((t) => {
  const question = deck.find((q) => q.id === t.question);
  if (!question) throw new Error(ui.errors.missing(t.question));
  return { ...t, question };
});
export function topicIndex(q: Q) {
  return units.findIndex((t) => t.question.id === q.topic);
}
export function status(grades: Grades, q: Q) {
  const g = grades[q.id];
  if (!g) return 0;
  if (g.grade === "miss" || g.grade === "seen") return 1;
  if (g.grade === "help") return 2;
  return g.retained ? 4 : 3;
}
export function chart(q: Q) {
  const options = fields.filter((f) => f.includes(q.region ?? ""));
  const seed = q.seed ?? 0;
  if (seed >= firstShuffle) {
    const variantIndex = Math.floor((seed - firstShuffle) / 5);
    return shuffled(
      options[variantIndex % options.length],
      Math.floor(variantIndex / options.length),
    );
  }
  const field = options[seed % options.length];
  return field.map((_, i) => field[(i + seed) % field.length]);
}
const operations: Record<string, (x: number) => number> = {
  parallax: (x) => 1 / x,
  light: (x) => x * 18,
  pull: (x) => 3600 / x ** 2,
  weight: (x) => x * 1.62,
  period: (x) => Math.sqrt(x ** 3),
  convert: (x) => x * 150,
};
export function variant(q: Q, seed: number): Q {
  if (q.sky?.kind === "locate")
    return { ...q, seed, answers: ["ABCD"[starOrder(seed, q.number).indexOf(0)]] };
  if (q.region) {
    const item = { ...q, seed };
    return { ...item, answers: [String(chart(item).indexOf(q.region) + 1)] };
  }
  if (!q.variant) return q;
  const { kind, values } = q.variant;
  const n = values[seed % values.length];
  const result = Number(operations[kind](n).toFixed(2));
  const format = (s: string) =>
    s
      .replaceAll("{n}", n.toLocaleString(ui.locale))
      .replaceAll("{result}", result.toLocaleString(ui.locale));
  return {
    ...q,
    seed,
    title: format(q.title),
    explain: format(q.explain),
    answers: [String(result)],
  };
}
export function draw(q: Q) {
  if (q.seed !== undefined) return q;
  if (q.region) {
    const options = fields.filter((f) => f.includes(q.region!));
    const index = Math.floor(Math.random() * options.length);
    const order = Math.floor(Math.random() * permutations(options[index].length));
    const angle = Math.floor(Math.random() * 5);
    return variant(q, firstShuffle + 5 * (order * options.length + index) + angle);
  }
  if (q.sky?.kind === "locate")
    return variant(q, firstShuffle + Math.floor(Math.random() * permutations(4)));
  return q.variant ? variant(q, Math.floor(Math.random() * q.variant.values.length)) : q;
}
export function examSet() {
  const used = new Set<string>();
  const take = (pool: Q[]) => {
    const available = pool.filter((q) => !used.has(q.topic));
    const chosen = available[Math.floor(Math.random() * available.length)];
    used.add(chosen.topic);
    return draw(chosen);
  };
  const sky = deck.filter((q) => q.mode === 0);
  const kind = skills[Math.floor(Math.random() * skills.length)];
  const season = Math.random() < 0.5 ? 4 : 10;
  const items = [
    take(sky.filter((q) => q.region && q.lesson === season)),
    take(sky.filter((q) => q.sky?.kind === kind && q.lesson !== season)),
    take(sky.filter((q) => q.map)),
    take(sky.filter((q) => !q.map && !q.region && q.sky?.kind !== kind)),
  ];
  const math = deck.filter((q) => q.variant);
  for (let i = 0; i < 4; i++) items.push(take(math));
  const knowledge = deck.filter((q) => q.mode === 2);
  const chapters = new Set<number>();
  for (let i = 0; i < 4; i++) {
    const item = take(knowledge.filter((q) => !chapters.has(q.lesson)));
    items.push(item);
    chapters.add(item.lesson);
  }
  return items;
}
