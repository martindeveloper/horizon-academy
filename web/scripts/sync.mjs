import { readFileSync, writeFileSync } from "node:fs";
// V aplikaci zveřejňujeme jen názvy a čísla lekcí, nikdy neveřejné odkazy.
const { items } = JSON.parse(readFileSync("../resources/index.json", "utf8"));
const lessons = items
  .filter((x) => x.kind === "course")
  .map(({ id, number, title, date }) => ({ id, number, title, date }));
if (new Set(lessons.map((x) => x.number)).size !== lessons.length)
  throw new Error("Duplicitní čísla lekcí");
writeFileSync("content/lessons.json", JSON.stringify(lessons, null, 2) + "\n");
