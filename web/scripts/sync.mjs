import { readFileSync, writeFileSync } from "node:fs";
// V aplikaci zveřejňujeme jen názvy a čísla lekcí, nikdy neveřejné odkazy.
const id = process.argv[2] ?? "ak1";
const catalog = JSON.parse(readFileSync("content/catalog.json", "utf8"));
if (!catalog.some((course) => course.id === id) || !/^[a-z][a-z0-9-]*$/.test(id))
  throw new Error("Neznámý kurz");
const source =
  process.argv[3] ??
  (id === "ak1" ? "../resources/index.json" : "../resources/" + id + "/index.json");
const { items } = JSON.parse(readFileSync(source, "utf8"));
const lessons = items
  .filter((x) => x.kind === "course")
  .map(({ id: lessonId, number, title, date }) => ({ id: lessonId, number, title, date }));
if (new Set(lessons.map((x) => x.number)).size !== lessons.length)
  throw new Error("Duplicitní čísla lekcí");
if (!lessons.length) throw new Error("Prázdný seznam lekcí");
writeFileSync("content/courses/" + id + "/lessons.json", JSON.stringify(lessons, null, 2) + "\n");
