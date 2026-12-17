import { coursePath } from "../content/catalog.ts";
import { skills, type Q } from "../content/deck.ts";
import type { Course } from "./course.ts";
const tabs = ["trenink", "lekce", "vysledky", "zaloha", "uceni"];
const modes = ["obloha", "vypocty", "znalosti"];
const steps = ["odhad", "pruzkum", "z-pameti"];
// Původní ID může prozradit odpověď. Kód zůstane stejný i po přeuspořádání úloh.
export function questionCode(id: string) {
  let hash = 2166136261;
  for (const c of id) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(36);
}
export type View = {
  tab: number;
  mode?: number;
  lesson?: number;
  question?: Q;
  topic?: number;
  step?: number;
};

const paths = ["practice", "lessons", "results", "backup", "learn", "exam", ""];
export const homeTab = paths.indexOf("");
export function createNavigation({
  info,
  deck,
  topics,
  lessons,
  chapters,
  units,
  variant,
  subset,
  exam,
}: Course) {
  const basePath = coursePath(info.id);
  const topicSlugs = topics.map(
    (t) =>
      lessons.find((l) => l.number === deck.find((q) => q.id === t.question)?.lesson)?.id ??
      t.question,
  );

  const byCode = new Map(deck.map((q) => [questionCode(q.id), q]));
  function legacyView(url: URL): View {
    const p = url.searchParams;
    const tab = Math.max(0, tabs.indexOf(p.get("tab") ?? ""));
    if (tab === 4) {
      const topic = topicSlugs.indexOf(p.get("tema") ?? "");
      return {
        tab,
        topic: topic < 0 ? undefined : topic,
        step: topic < 0 ? 0 : Math.max(0, steps.indexOf(p.get("krok") ?? "")),
      };
    }
    if (tab !== 0) return { tab };
    const selected = lessons.find((l) => l.id === p.get("lekce"));
    const lesson = selected && deck.some((q) => q.lesson === selected.number) ? selected.number : 0;
    const mode = lesson ? -1 : modes.indexOf(p.get("rezim") ?? "");
    const q = byCode.get(p.get("uloha") ?? "");
    const question =
      q && (!lesson || q.lesson === lesson) && (mode < 0 || q.mode === mode) ? q : undefined;
    return { tab, mode, lesson, question };
  }

  const filters = [
    "sky",
    "calculations",
    "knowledge",
    "maps",
    "numbers",
    "brightest",
    "neighbors",
    "directions",
    "stars",
    "patterns",
  ];
  const phases = ["predict", "explore", "recall"];

  function chapter(number: number) {
    return chapters[number] ?? String(number);
  }
  function readView(url: URL): View {
    if (url.searchParams.has("tab")) return legacyView(url);
    const [name, section, slug, stage, extra] = (
      url.pathname === basePath || url.pathname.startsWith(basePath + "/")
        ? url.pathname.slice(basePath.length)
        : url.pathname
    )
      .split("/")
      .slice(1);
    const tab = paths.indexOf(name || "");
    if (tab < 0 || (tab === 5 && !exam)) return { tab: homeTab };
    if (tab === 4) {
      if (section === "recall") {
        const index = units.findIndex((t) => t.question.number === Number(slug));
        return { tab, topic: index < 0 ? undefined : index, step: index < 0 ? 0 : 2 };
      }
      const topic = units.findIndex(
        (t) => chapter(t.question.lesson) === section && (!slug || slug === t.id),
      );
      return {
        tab,
        topic: topic < 0 ? undefined : topic,
        step: topic < 0 ? 0 : Math.max(0, phases.indexOf(stage)),
      };
    }
    if (tab !== 0) return { tab };
    const lesson =
      section === "lessons" ? (deck.find((q) => chapter(q.lesson) === slug)?.lesson ?? 0) : 0;
    const filter = filters.indexOf(section);
    const mode = subset(filter).length ? filter : -1;
    const number = Number(lesson ? stage : slug);
    const seed = Number(lesson ? extra : stage);
    const q = deck.find(
      (item) =>
        item.number === number &&
        (!lesson || item.lesson === lesson) &&
        (mode >= 5
          ? item.sky?.kind === skills[mode - 5]
          : mode === 3
            ? !!item.region
            : mode === 4
              ? !!item.variant
              : mode < 0 || item.mode === mode),
    );
    return {
      tab,
      lesson,
      mode,
      question:
        q &&
        (q.variant || q.region || q.sky?.kind === "locate") &&
        Number.isSafeInteger(seed) &&
        seed > 0
          ? variant(q, seed - 1)
          : q,
    };
  }
  function viewUrl(base: URL, { tab, mode = -1, lesson, question, topic, step = 0 }: View) {
    const url = new URL(base);
    for (const key of ["tab", "tema", "krok", "lekce", "rezim", "uloha"])
      url.searchParams.delete(key);
    const parts = [paths[tab]];
    if (tab === 4 && topic !== undefined) {
      const unit = units[topic];
      if (step === 2) parts.push("recall", String(unit.question.number));
      else {
        parts.push(chapter(unit.question.lesson), unit.id);
        if (step) parts.push(phases[step]);
      }
    }
    if (tab === 0) {
      if (lesson) parts.push("lessons", chapter(lesson));
      else if (mode >= 0) parts.push(filters[mode]);
      else if (question) parts.push("mixed");
      if (question) {
        parts.push(String(question.number));
        if (question.seed !== undefined) parts.push(String(question.seed + 1));
      }
    }
    url.pathname = tab === homeTab ? basePath : basePath + "/" + parts.join("/");
    return url;
  }
  function navigate(view: View, replace = false) {
    const url = viewUrl(new URL(window.location.href), view);
    if (url.href === window.location.href) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
  return { readView, viewUrl, navigate, chapter };
}
