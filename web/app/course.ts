import type { CourseData } from "../content/data.ts";
import { createDeck, skills, type Q } from "../content/deck.ts";
import { ui } from "../i18n/index.ts";
import { firstShuffle, permutations, shuffled, starOrder } from "./order.ts";
import type { Grades } from "./progress.ts";

export function status(grades: Grades, q: Q) {
  const g = grades[q.id];
  if (!g) return 0;
  if (g.grade === "miss" || g.grade === "seen") return 1;
  if (g.grade === "help") return 2;
  return g.retained ? 4 : 3;
}

export function createCourse(data: CourseData) {
  const { info, topics, fields, lessons, chapters, exam, anchors } = data;
  const { deck, atlas, constellation, explanation } = createDeck(data.questions);
  const slug = /^[a-z0-9][a-z0-9-]*$/;
  if (
    new Set(lessons.map((l) => l.id)).size !== lessons.length ||
    new Set(lessons.map((l) => l.number)).size !== lessons.length ||
    lessons.some((l) => !l.id || !l.title || !Number.isInteger(l.number) || l.number < 1) ||
    new Set(Object.values(chapters)).size !== Object.keys(chapters).length ||
    Object.values(chapters).some((s) => s === "recall" || !slug.test(s))
  )
    throw new Error(ui.errors.data(info.id));
  const units = topics.map((t) => {
    const question = deck.find((q) => q.id === t.question);
    if (
      !question ||
      question.topic !== question.id ||
      !slug.test(t.id) ||
      !Array.isArray(t.choices) ||
      t.choices.length < 2 ||
      !Number.isInteger(t.correct) ||
      !t.choices[t.correct]
    )
      throw new Error(ui.errors.missing(t.question));
    return { ...t, question };
  });
  function topicIndex(q: Q) {
    return units.findIndex((t) => t.question.id === q.topic);
  }
  const paths = units.map((t) => chapters[t.question.lesson] + "/" + t.id);
  if (
    !units.length ||
    new Set(paths).size !== units.length ||
    new Set(units.map((t) => t.question.id)).size !== units.length
  )
    throw new Error(ui.errors.data(info.id));
  for (const q of deck) {
    if (
      !lessons.some((l) => l.number === q.lesson) ||
      !chapters[q.lesson] ||
      units[topicIndex(q)]?.question.lesson !== q.lesson ||
      (q.map && !anchors[q.map]) ||
      (q.region && !fields.some((f) => f.includes(q.region!))) ||
      (q.sky && !anchors[q.sky.code])
    )
      throw new Error(ui.errors.data(q.id));
  }
  function subset(m: number, l = 0) {
    if (m >= 5) return deck.filter((x) => x.sky?.kind === skills[m - 5]);
    if (m === 3) return deck.filter((x) => x.region);
    if (m === 4) return deck.filter((x) => x.variant);
    return deck.filter((x) => (m < 0 || m === x.mode) && (!l || l === x.lesson));
  }
  const availableSkills = skills.filter((_, i) => subset(i + 5).length);
  function chart(q: Q) {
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
  function variant(q: Q, seed: number): Q {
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
  function draw(q: Q) {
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
  const examSize = exam?.sections.reduce((n, part) => n + part.count, 0) ?? 0;
  function examSet() {
    const used = new Set<string>();
    const take = (pool: Q[]) => {
      const available = pool.filter((q) => !used.has(q.topic));
      const chosen = available[Math.floor(Math.random() * available.length)];
      if (!chosen) throw new Error(ui.errors.data(info.id));
      used.add(chosen.topic);
      return draw(chosen);
    };
    if (!exam) throw new Error(ui.errors.data(info.id));
    if (!exam.seasons) {
      return exam.sections.flatMap(({ mode, count }) => {
        used.clear();
        const pool = subset(mode);
        return Array.from({ length: count }, () => take(pool));
      });
    }
    const sky = deck.filter((q) => q.mode === 0);
    const kind = skills[Math.floor(Math.random() * skills.length)];
    const season = exam.seasons[Math.floor(Math.random() * 2)];
    const items = [
      take(sky.filter((q) => q.region && q.lesson === season)),
      take(
        sky.filter(
          (q) => q.sky?.kind === kind && q.lesson === exam.seasons?.find((n) => n !== season),
        ),
      ),
      take(sky.filter((q) => q.map)),
      take(sky.filter((q) => !q.map && !q.region && q.sky?.kind !== kind)),
    ];
    const math = subset(1).filter((q) => q.variant);
    for (let i = 0; i < 4; i++) items.push(take(math));
    const knowledge = deck.filter((q) => q.mode === 2);
    const usedLessons = new Set<number>();
    for (let i = 0; i < 4; i++) {
      const item = take(knowledge.filter((q) => !usedLessons.has(q.lesson)));
      items.push(item);
      usedLessons.add(item.lesson);
    }
    return items;
  }
  if (exam) {
    const modes = exam.sections.map((part) => part.mode);
    if (!modes.length || new Set(modes).size !== modes.length || !exam.note)
      throw new Error(ui.errors.data(info.id));
    for (const { mode, count, description } of exam.sections) {
      if (
        !Number.isInteger(count) ||
        count < 1 ||
        ![0, 1, 2].includes(mode) ||
        !description ||
        new Set(subset(mode).map((q) => q.topic)).size < count
      )
        throw new Error(ui.errors.data(info.id));
    }
    if (
      exam.seasons &&
      (modes.join() !== "0,1,2" ||
        exam.sections.some((p) => p.count !== 4) ||
        exam.seasons.length !== 2 ||
        new Set(exam.seasons).size !== 2 ||
        exam.seasons.some(
          (n) =>
            !deck.some((q) => q.region && q.lesson === n) ||
            skills.some((k) => !deck.some((q) => q.sky?.kind === k && q.lesson === n)),
        ) ||
        new Set(
          subset(1)
            .filter((q) => q.variant)
            .map((q) => q.topic),
        ).size < 4 ||
        new Set(subset(2).map((q) => q.lesson)).size < 4)
    )
      throw new Error(ui.errors.data(info.id));
  }
  return {
    info,
    deck,
    atlas,
    constellation,
    explanation,
    topics,
    units,
    fields,
    anchors,
    lessons,
    chapters,
    exam,
    examSize,
    availableSkills,
    subset,
    chart,
    topicIndex,
    variant,
    draw,
    examSet,
  };
}
export type Course = ReturnType<typeof createCourse>;
