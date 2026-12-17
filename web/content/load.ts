import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { published } from "./catalog.ts";
import type { CourseData } from "./data.ts";

// Pouze při sestavení stránky. Do klienta putuje jediný vybraný kurz.
export function loadCourse(id: string): CourseData {
  const info = published.find((c) => c.id === id);
  if (!info) throw new Error("Neznámý kurz: " + id);
  const folder = join(process.cwd(), "content", "courses", info.id);
  function read(name: string, fallback?: unknown) {
    const file = join(folder, name + ".json");
    if (fallback !== undefined && !existsSync(file)) return fallback;
    return JSON.parse(readFileSync(file, "utf8"));
  }
  return {
    info,
    lessons: read("lessons"),
    chapters: read("chapters"),
    topics: read("learn"),
    questions: [...read("questions"), ...read("sky-skills", [])],
    fields: read("fields", []),
    anchors: read("anchors", {}),
    exam: read("exam", null),
  };
}
