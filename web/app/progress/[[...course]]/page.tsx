import { notFound } from "next/navigation";

import { published } from "../../../content/catalog";
import { loadCourse } from "../../../content/load";
import { ui } from "../../../i18n";
import Dashboard from "../../Dashboard";

export const metadata = { title: ui.format.pair(ui.nav.progress, ui.brand.name) };
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ course: [] }, ...published.map(({ id }) => ({ course: [id] }))];
}
export default async function ProgressPage({ params }: { params: Promise<{ course?: string[] }> }) {
  const { course } = await params;
  const id = course?.[0] ?? published[0]?.id;
  if ((course?.length ?? 0) > 1 || !published.some((c) => c.id === id)) notFound();
  const { lessons, questions, chapters, exam } = loadCourse(id);
  return (
    <Dashboard
      key={id}
      hasExam={!!exam}
      id={id}
      lessons={lessons.map((l) => ({ ...l, slug: chapters[l.number] ?? String(l.number) }))}
      items={questions.map((q) => ({ id: q.id, lesson: q.lesson, mode: q.mode, region: q.region }))}
    />
  );
}
