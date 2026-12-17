import { legacyCourse } from "../content/catalog.ts";
import { ui } from "../i18n/index.ts";
import { history, type History } from "./achievements.ts";
export type Grades = Record<
  string,
  {
    grade: string;
    correct: number;
    attempts: number;
    streak: number;
    due: number;
    retained: boolean;
    history?: History;
    priorReview?: boolean;
  }
>;

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const count = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
export function validate(data: unknown): Grades {
  if (!isObject(data)) throw new Error(ui.errors.overview);
  const grades: Grades = Object.create(null);
  for (const [id, r] of Object.entries(data)) {
    if (
      !id ||
      id.length > 160 ||
      id in Object.prototype ||
      !isObject(r) ||
      !count(r.streak) ||
      !count(r.attempts) ||
      !count(r.correct) ||
      !count(r.due) ||
      r.due > 8640000000000000 ||
      (r.attempts === 0) !== (r.grade === "seen") ||
      r.correct > r.attempts ||
      r.streak > r.correct ||
      !["ok", "help", "miss", "seen"].includes(String(r.grade)) ||
      typeof r.grade !== "string" ||
      (r.grade === "ok") !== r.streak > 0
    )
      throw new Error(ui.errors.grade);
    grades[id] = {
      ...(r.history === undefined ? {} : { history: history(r.history) }),
      ...(r.priorReview === true ? { priorReview: true } : {}),
      grade: r.grade,
      retained: r.retained === true && r.grade === "ok",
      attempts: r.attempts,
      correct: r.correct,
      due: r.due,
      streak: r.streak,
    };
  }
  return grades;
}
export function createProgress(course: string) {
  const storageKey =
    course === legacyCourse ? "ak1-demo-v1" : "horizon-academy:" + course + ":progress:v1";
  function readProgress(): Grades {
    return validate(JSON.parse(localStorage.getItem(storageKey) ?? "{}"));
  }
  function encode(grades: Grades) {
    return JSON.stringify(
      {
        format: "horizon-academy",
        course,
        version: 1,
        exportedAt: new Date().toISOString(),
        grades: validate(grades),
      },
      null,
      2,
    );
  }
  function decode(text: string) {
    const data = JSON.parse(text);
    if (
      isObject(data) &&
      (data.format === "horizon-academy" || data.format === "astro-ak1") &&
      (data.course === undefined ? legacyCourse : data.course) !== course
    )
      throw new Error(ui.errors.otherCourse);
    if (
      !isObject(data) ||
      (data.format !== "horizon-academy" && data.format !== "astro-ak1") ||
      (data.format === "astro-ak1" && course !== legacyCourse) ||
      data.version !== 1 ||
      typeof data.exportedAt !== "string" ||
      !Number.isFinite(Date.parse(data.exportedAt))
    )
      throw new Error(ui.errors.format);
    return { date: new Date(data.exportedAt), grades: validate(data.grades) };
  }
  return { storageKey, readProgress, encode, decode };
}
